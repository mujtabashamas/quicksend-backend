const CONSTANTS = require("../constants");
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const userModel = require('../models/user.model');
const emailStrategyModel = require('../models/emailStrategy.model');
const emailCategoryModel = require('../models/emailCategory.model');

const addEmailStrategy = async (req, res) => {
  try {
    let { name, category } = req.body;
    const userId = req.user._id;
    const workspaceId = req.user.defaultWorkspaceId;

    let emailCategory = await emailCategoryModel.findOne({ name: category, workspaceId });
    if (!emailCategory) {
      emailCategory = new emailCategoryModel({ name: category, workspaceId });
      emailCategory = await emailCategory.save();
    }

    let emailStrategy = new emailStrategyModel({
      name, category, userId, workspaceId, categoryId: emailCategory._id
    });
    emailStrategy = await emailStrategy.save();

    return res.status(200).json({ message: 'Email Strategy added successfully', result: emailStrategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const editEmailStrategy = async (req, res) => {
  try {
    let { subject, description, logo, shipInDays, categories } = req.body;
    const userId = req.user._id;
    const emailStrategyId = req.params.id;

    let emailStrategy = await emailStrategyModel.findOne({ _id: emailStrategyId, userId });
    if (!emailStrategy) {
      return res.status(404).json({ message: 'Email Strategy not found', result: false });
    }

    logo = "https://img.freepik.com/free-photo/space-background-realistic-starry-night-cosmos-shining-stars-milky-way-stardust-color-galaxy_1258-154643.jpg"

    emailStrategy.subject = subject;
    emailStrategy.description = description;
    emailStrategy.logo = logo;
    emailStrategy.shipInDays = shipInDays;
    emailStrategy.categories = categories;
    emailStrategy = await emailStrategy.save();

    return res.status(200).json({ message: 'Email Strategy updated successfully', result: emailStrategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const deleteEmailStrategy = async (req, res) => {
  try {
    const userId = req.user._id;
    const emailStrategyId = req.params.id;

    let emailStrategy = await emailStrategyModel.findOne({ _id: emailStrategyId, userId });
    if (!emailStrategy) {
      return res.status(404).json({ message: 'Email Strategy not found', result: false });
    }

    emailStrategy = await emailStrategy.remove();

    return res.status(200).json({ message: 'Email Strategy deleted successfully', result: true });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const getEmailStrategies = async (req, res) => {
  try {
    const userId = req.user._id;

    let emailStrategies = await emailStrategyModel.find({ userId });

    return res.status(200).json({ message: 'Email Strategies fetched successfully', result: emailStrategies });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const getEmailStrategy = async (req, res) => {
  try {
    const userId = req.user._id;
    const emailStrategyId = req.params.id;

    let emailStrategy = await emailStrategyModel.findOne({ _id: emailStrategyId, userId });
    if (!emailStrategy) {
      return res.status(404).json({ message: 'Email Strategy not found', result: false });
    }

    return res.status(200).json({ message: 'Email Strategy fetched successfully', result: emailStrategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

module.exports = {
  addEmailStrategy,
  editEmailStrategy,
  deleteEmailStrategy,
  getEmailStrategies,
  getEmailStrategy
}
