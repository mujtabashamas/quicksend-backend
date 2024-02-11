const CONSTANTS = require('../constants');
const workspaceModel = require('../models/workspace.model');
const userModel = require('../models/user.model');
const senderEmailModel = require('../models/senderEmail.model');
const domainModel = require('../models/domain.model');
const categoryModel = require('../models/category.model');
const supportModel = require('../models/support.model');
const { v4: uuidv4 } = require('uuid');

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
    let newUser = new userModel({
      firstName,
      lastName,
      email,
      password,
      defaultWorkspaceId: workspace._id,
      workspaceIds: [workspace._id]
    });
    newUser = await newUser.save();

    workspace.userIds.push(newUser._id);
    workspace = await workspace.save();

    // send email here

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

    let domainCheck = await domainModel.findOne({ domain });
    if (!domainCheck) {

    }

    let code = uuidv4();
    let codeExpires = addHours(new Date(), 24);
    let senderEmail = new senderEmailModel({
      address,
      code,
      codeExpires,
      workspaceId: workspace._id
    });
    senderEmail = await senderEmail.save();

    return res.status(200).json({ message: 'Sender email added', result: senderEmail });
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

    let senderEmails = await senderEmailModel.find({ workspaceId: workspace._id });
    console.log(senderEmails);
    senderEmails = senderEmails.map(senderEmail => {
      return {
        _id: senderEmail._id,
        address: senderEmail.address,
        verified: senderEmail.verified,
        codeExpires: senderEmail.codeExpires,
        category: senderEmail.category,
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

    if (senderEmail.workspaceId.toString() !== workspace._id.toString()) {
      return res.status(400).json({ message: 'Sender email not in workspace', result: false });
    }

    await senderEmailModel.deleteOne({ _id: senderEmailId });

    return res.status(200).json({ message: 'Sender email removed', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

// category management
const addorEditCategory = async (req, res) => {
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
      category.senderEmail = senderEmail;
      category.senderEmailId = senderEmailExist._id;
      category = await category.save();

      senderEmailExist.category = name;
      senderEmailExist.categoryId = category._id;
      senderEmailExist = await senderEmailExist.save();

      return res.status(200).json({ message: 'Category updated', result: category });
    } else {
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
    }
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
  removeSenderEmail,
  addorEditCategory,
  getCategories,
  addSupport
}