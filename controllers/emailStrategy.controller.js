const CONSTANTS = require("../constants");
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const userModel = require('../models/user.model');
const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const workspaceModel = require('../models/workspace.model');

const addEmailStrategy = async (req, res) => {
  try {
    let { name, category } = req.body;
    const userId = req.user._id;
    const workspaceId = req.user.defaultWorkspaceId;

    let categoryExist = await categoryModel.findOne({ name: category, workspaceId });
    if (!categoryExist) {
      categoryExist = new categoryModel({ name: category, workspaceId });
      categoryExist = await categoryExist.save();
    }

    let strategy = new strategyModel({
      name, category, userId, workspaceId, categoryId: categoryExist._id
    });
    strategy = await strategy.save();

    return res.status(200).json({ message: 'Strategy added successfully', result: strategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const editEmailStrategy = async (req, res) => {
  try {
    let { subject, description, logo, shipInDays, categories } = req.body;
    const userId = req.user._id;
    const strategyId = req.params.id;

    let strategy = await strategyModel.findOne({ _id: strategyId, userId });
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    logo = "https://img.freepik.com/free-photo/space-background-realistic-starry-night-cosmos-shining-stars-milky-way-stardust-color-galaxy_1258-154643.jpg"

    strategy.subject = subject;
    strategy.description = description;
    strategy.logo = logo;
    strategy.shipInDays = shipInDays;
    strategy.categories = categories;
    strategy = await strategy.save();

    return res.status(200).json({ message: 'Strategy updated successfully', result: strategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const deleteEmailStrategy = async (req, res) => {
  try {
    const userId = req.user._id;
    const strategyId = req.params.id;

    let strategy = await strategyModel.findOne({ _id: strategyId, userId });
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    strategy = await strategy.remove();

    return res.status(200).json({ message: 'Strategy deleted successfully', result: true });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const getEmailStrategies = async (req, res) => {
  try {
    const workspaceId = req.user.defaultWorkspaceId;
    let emailStrategies = await strategyModel.find({ workspaceId });

    const categories = await categoryModel.find({ workspaceId });
    emailStrategies = emailStrategies.map(strategy => {
      return {
        _id: strategy._id,
        name: strategy.name,

      };
    });

    return res.status(200).json({ message: 'Email Strategies fetched successfully', result: emailStrategies });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const getEmailStrategy = async (req, res) => {
  try {
    const workspaceId = req.user.defaultWorkspaceId;
    const strategyId = req.params.id;
    let strategy = await strategyModel.findOne({ _id: strategyId, workspaceId: workspaceId });
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    return res.status(200).json({ message: 'Strategy fetched successfully', result: strategy });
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
