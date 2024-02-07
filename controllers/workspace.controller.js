const CONSTANTS = require('../constants');
const workspaceModel = require('../models/workspace.model');
const userModel = require('../models/user.model');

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

    return res.status(200).json({ message: 'Users found', result: true, users });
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

    let userId = req.params.userId;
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

module.exports = {
  addUsersToWorkspace,
  getWorkspaceUsers,
  removeUserFromWorkspace
}