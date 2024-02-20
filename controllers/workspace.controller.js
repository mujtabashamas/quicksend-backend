const CONSTANTS = require('../constants');
const workspaceModel = require('../models/workspace.model');
const userModel = require('../models/user.model');
const senderEmailModel = require('../models/senderEmail.model');
const senderDomainModel = require('../models/senderDomain.model');
const categoryModel = require('../models/category.model');
const supportModel = require('../models/support.model');
const { v4: uuidv4 } = require('uuid');

const {
  sendMail,
  accountSenderEmailVerificationTemplate
} = require("../services/email.service");

const {
  addResendDomain,
  getResendDomain,
  verifyResendDomain,
  deleteResendDomain
} = require('../services/resend.service');
const { get } = require('mongoose');

function addDays(date, days) {
  days = parseInt(days[0]);
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.getTime();
}

function addHours(date, hours) {
  hours = parseInt(hours);
  var result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result.getTime();
}

function generatePassword(length) {
  let password = '';
  let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < length; i++) {
    password += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return password;
}

// user management
const addUsersToWorkspace = async (req, res) => {
  try {
    let user = req.user;

    console.log(user)

    if (user.role !== "director") {
      return res.status(400).json({ message: 'Only director can add users', result: false });
    }

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    const { firstName, lastName, email } = req.body;

    let userExist = await userModel.findOne({ email });
    if (userExist) {
      return res.status(400).json({ message: 'User already exist', result: false });
    };

    let password = generatePassword(8);
    console.log(password);
    let code = uuidv4();
    let newUser = new userModel({
      firstName,
      lastName,
      code,
      email,
      password,
      defaultWorkspaceId: workspace._id,
      workspaceIds: [workspace._id]
    });
    newUser = await newUser.save();

    workspace.userIds.push(newUser._id);
    workspace = await workspace.save();

    // send email heres
    let verifyLink = `${CONSTANTS.APP_BACKEND_URL}/api/auth/verify?code=${code}`;
    console.log(verifyLink);
    let template = accountSenderEmailVerificationTemplate(`Welcome to ${CONSTANTS.APP_NAME}`, email, password, verifyLink);
    await sendMail(email, `Welcome to ${CONSTANTS.APP_NAME}`, template);

    return res.status(200).json({ message: 'User added', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const getWorkspaceUsers = async (req, res) => {
  try {
    let user = req.user;

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    let users = await userModel.find({ _id: { $in: workspace.userIds } });
    users = users.map(user => {
      return {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

    return res.status(200).json({ message: 'Users found', result: users });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const removeUserFromWorkspace = async (req, res) => {
  try {
    let user = req.user;

    if (user.role !== "director") {
      return res.status(400).json({ message: 'Only director can remove users', result: false });
    }

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    let userId = req.params.id;
    let userToRemove = await userModel.findById(userId);
    if (!userToRemove) {
      return res.status(400).json({ message: 'User not found', result: false });
    }

    if (userToRemove.role === "director") {
      return res.status(400).json({ message: 'Director cannot be removed', result: false });
    }

    if (!workspace.userIds.includes(userId)) {
      return res.status(400).json({ message: 'User not in workspace', result: false });
    }

    workspace.userIds = workspace.userIds.filter(id => id.toString() !== userId);
    workspace = await workspace.save();

    // delete user
    userToRemove.workspaceIds = userToRemove.workspaceIds.filter(id => id.toString() !== workspace._id);
    if (user.workspaceIds.length < 1) {
      await userModel.deleteOne({ _id: userId });
    } else {
      userToRemove.defaultWorkspaceId = userToRemove.workspaceIds[0];
      userToRemove = await userToRemove.save();
    }

    return res.status(200).json({ message: 'User removed', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

// email management
const addSenderEmail = async (req, res) => {
  try {
    let user = req.user;

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    const { address } = req.body;

    let domain = address.split("@")[1];
    let senderDomain = await senderDomainModel.findOne({ domain });
    if (!senderDomain) {
      let resendDomain = await addResendDomain(domain);
      if (!resendDomain) {
        return res.status(400).json({ message: 'Domain is invalid', result: false });
      }

      if (resendDomain.hasOwnProperty('statusCode')) {
        if (resendDomain.statusCode !== 200) {
          return res.status(400).json({ message: resendDomain.message, result: false });
        }
      }

      let senderEmailExist = await senderEmailModel.findOne({ address, workspaceId: workspace._id });
      if (senderEmailExist) {
        return res.status(400).json({ message: 'Sender email already exist', result: false });
      }

      senderDomain = new senderDomainModel({
        domain,
        records: resendDomain.records,
        resendResult: resendDomain,
        workspaceId: workspace._id
      });
      senderDomain = await senderDomain.save();
    } else {
      if (senderDomain.workspaceId.toString() !== workspace._id.toString()) {
        return res.status(400).json({ message: 'Domain already allocated', result: false });
      }

      if (!senderDomain.verified) {
        return res.status(400).json({ message: 'Verify domain first', result: false });
      }
    }

    let code = uuidv4();
    let codeExpires = addHours(new Date(), 72);
    let senderEmail = new senderEmailModel({
      address,
      domain,
      code,
      codeExpires,
      senderDomainId: senderDomain._id,
      workspaceId: workspace._id
    });
    senderEmail = await senderEmail.save();

    let verifyLink = `${CONSTANTS.APP_URL}/api/workspace/verify-email?code=${code}`
    console.log(verifyLink);
    let template = accountSenderEmailVerificationTemplate('Verify Sender Email', code, verifyLink);
    await sendMail(user.email, "Verify Sender Email", template);

    let result = {
      _id: senderEmail._id,
      address: senderEmail.address,
      verified: senderEmail.verified,
      category: senderEmail.category,
      domain: senderEmail.domain,
      records: senderDomain.records,
      domainVerified: senderDomain.verified,
      status: senderDomain.resendResult.status,
      createdAt: senderEmail.createdAt,
      updatedAt: senderEmail.updatedAt
    };

    return res.status(200).json({
      message: 'Sender email added', result
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const verifySenderEmail = async (req, res) => {
  try {
    const { code } = req.query;

    let senderEmail = await senderEmailModel.findOne({ code });
    if (!senderEmail) {
      return res.redirect(`${CONSTANTS.env.APP_URL}`);
    }

    if (senderEmail.code !== code) {
      return res.redirect(`${CONSTANTS.env.APP_URL}`);
    }

    if (!senderEmail.verified) {
      senderEmail.code = null
      senderEmail.verified = true
      senderEmail = await senderEmail.save()
    }

    return res.redirect(`${CONSTANTS.APP_VERIFY_EMAIL_REDIRECT_URL}`);
  } catch (err) {
    console.error(err)
    return res.redirect(`${CONSTANTS.APP_URL}`);
  }
}

const verifySenderEmailApp = async (req, res) => {
  try {
    const { code } = req.body;

    let senderEmail = await senderEmailModel.findOne({ code });
    if (!senderEmail) {
      return res.status(400).json({ message: 'Sender email not found', result: false });
    }

    if (senderEmail.code !== code) {
      return res.status(400).json({ message: 'Invalid code', result: false });
    }

    if (!senderEmail.verified) {
      senderEmail.code = null
      senderEmail.verified = true
      senderEmail = await senderEmail.save()
    }

    return res.status(200).json({ message: 'Sender email verified', result: true });
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const verifySenderEmailDomain = async (req, res) => {
  try {
    let user = req.user;
    let workspaceId = user.defaultWorkspaceId;
    const senderEmailId = req.params.id;

    let senderEmail = await senderEmailModel.findOne({ _id: senderEmailId, workspaceId });
    if (!senderEmail) {
      return res.status(400).json({ message: 'Sender email not found', result: false });
    }

    let senderDomain = await senderDomainModel.findById(senderEmail.senderDomainId);
    if (!senderDomain) {
      return res.status(400).json({ message: 'Sender domain not found', result: false });
    }

    let resendDomainId = senderDomain.resendResult.id;

    let verify = await verifyResendDomain(resendDomainId);
    if (!verify) {
      return res.status(400).json({ message: 'Domain verification failed', result: false });
    }

    let resendDomain = await getResendDomain(resendDomainId);
    if (!resendDomain) {
      return res.status(400).json({ message: 'Domain verification failed', result: false });
    }

    //Possible domain status return types include "not_started", "pending", "verified", "failure", and "temporary_failure".
    if (resendDomain.status === "not_started") {
      return res.status(400).json({ message: 'Domain verification not started', result: false });
    }

    if (resendDomain.status === "pending") {
      return res.status(400).json({ message: 'Domain verification pending', result: false });
    }

    if (resendDomain.status === "failure" || resendDomain.status === "temporary_failure") {
      return res.status(400).json({ message: 'Domain verification failed, check dns records', result: false });
    }

    if (resendDomain.status === "verified") {
      senderDomain.verified = true;
      senderDomain.resendResult = resendDomain;
      senderDomain.records = resendDomain.records;
      senderDomain = await senderDomain.save();
    }

    return res.status(200).json({ message: 'Domain verified', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const getSenderEmails = async (req, res) => {
  try {
    let user = req.user;

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }



    let senderEmails = await senderEmailModel.find({ workspaceId: workspace._id }).populate('senderDomainId');
    senderEmails = senderEmails.map(senderEmail => {
      return {
        _id: senderEmail._id,
        address: senderEmail.address,
        verified: senderEmail.verified,
        category: senderEmail.category,
        domain: senderEmail.domain,
        records: senderEmail?.senderDomainId?.records,
        domainVerified: senderEmail?.senderDomainId?.verified,
        status: senderEmail?.senderDomainId?.resendResult?.status,
        createdAt: senderEmail.createdAt,
        updatedAt: senderEmail.updatedAt
      }
    });

    return res.status(200).json({ message: 'Sender emails found', result: senderEmails });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const removeSenderEmail = async (req, res) => {
  try {
    let user = req.user;

    if (user.role !== "director") {
      return res.status(400).json({ message: 'Only director can remove sender email', result: false });
    }

    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    let senderEmailId = req.params.id;
    let senderEmail = await senderEmailModel.findOne({ _id: senderEmailId, workspaceId: user.defaultWorkspaceId });
    if (!senderEmail) {
      return res.status(400).json({ message: 'Sender email not found', result: false });
    }

    let senderDomain = await senderDomainModel.findById(senderEmail.senderDomainId);
    if (!senderDomain) {
      return res.status(400).json({ message: 'Sender domain not found', result: false });
    }

    let deleteResend = await deleteResendDomain(senderDomain.resendResult.id);
    if (!deleteResend) {
      return res.status(400).json({ message: 'Domain deletion failed', result: false });
    }

    if (deleteResend.hasOwnProperty('statusCode')) {
      if (deleteResend.statusCode !== 200) {
        return res.status(400).json({ message: deleteResend.message, result: false });
      }
    }

    if (senderEmail.workspaceId.toString() !== workspace._id.toString()) {
      return res.status(400).json({ message: 'Sender email not in workspace', result: false });
    }

    await senderEmailModel.deleteOne({ _id: senderEmailId });
    await senderDomainModel.deleteOne({ _id: senderEmail.senderDomainId });

    return res.status(200).json({ message: 'Sender email removed', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

// category management
const addCategory = async (req, res) => {
  try {
    let user = req.user;
    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    const { name, senderEmail } = req.body;

    let senderEmailExist = await senderEmailModel.findOne({ address: senderEmail, workspaceId: workspace._id });
    if (!senderEmailExist) {
      return res.status(400).json({ message: 'Sender email not found', result: false });
    }

    let category = await categoryModel.findOne({ name, workspaceId: workspace._id });
    if (category) {
      return res.status(400).json({ message: 'Category already exist', result: false });
    }

    category = new categoryModel({
      name,
      senderEmail,
      senderEmailId: senderEmailExist._id,
      workspaceId: workspace._id
    });
    category = await category.save();

    senderEmailExist.category = name;
    senderEmailExist.categoryId = category._id;
    senderEmailExist = await senderEmailExist.save();

    return res.status(200).json({ message: 'Category added', result: category });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const editCategory = async (req, res) => {
  try {
    let user = req.user;
    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    const categoryId = req.params.id;
    const { name, senderEmail } = req.body;

    let senderEmailExist = await senderEmailModel.findOne({ address: senderEmail, workspaceId: workspace._id });
    if (!senderEmailExist) {
      return res.status(400).json({ message: 'Sender email not found', result: false });
    }

    let category = await categoryModel.findOne({ _id: categoryId, workspaceId: workspace._id });
    if (!category) {
      return res.status(400).json({ message: 'Category not found', result: false });
    }

    category.name = name;
    category.senderEmail = senderEmail;
    category.senderEmailId = senderEmailExist._id;
    category = await category.save();

    senderEmailExist.category = name;
    senderEmailExist.categoryId = category._id;
    senderEmailExist = await senderEmailExist.save();

    return res.status(200).json({ message: 'Category updated', result: category });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const getCategories = async (req, res) => {
  try {
    let user = req.user;
    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    let categories = await categoryModel.find({ workspaceId: workspace._id });
    categories = categories.map(category => {
      return {
        _id: category._id,
        name: category.name,
        senderEmail: category.senderEmail,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt
      }
    });

    return res.status(200).json({ message: 'Categories found', result: categories });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const deleteCategory = async (req, res) => {
  try {
    let user = req.user;
    let workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    if (!workspace) {
      return res.status(400).json({ message: 'Workspace not found', result: false });
    }

    const categoryId = req.params.id;

    let category = await categoryModel.findOne({ _id: categoryId, workspaceId: workspace._id });
    if (!category) {
      return res.status(400).json({ message: 'Category not found', result: false });
    }

    // add checks

    await categoryModel.deleteOne({ _id: categoryId });

    return res.status(200).json({ message: 'Category deleted', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

// support management
const addSupport = async (req, res) => {
  try {
    let user = req.user;
    let workspace = null;
    if (user) {
      workspace = await workspaceModel.findById(user.defaultWorkspaceId);
    }

    const { email, body } = req.body;

    let support = new supportModel({
      email,
      body,
      workspaceId: workspace ? workspace._id : null
    });
    support = await support.save();

    return res.status(200).json({ message: 'Support added', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

module.exports = {
  addUsersToWorkspace,
  getWorkspaceUsers,
  removeUserFromWorkspace,
  addSenderEmail,
  getSenderEmails,
  verifySenderEmail,
  verifySenderEmailDomain,
  verifySenderEmailApp,
  removeSenderEmail,
  addCategory,
  editCategory,
  getCategories,
  addSupport,
  deleteCategory
}