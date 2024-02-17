const CONSTANTS = require("../constants");

const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const strategyTaskModel = require('../models/strategyTask.model');

const addEmailStrategy = async (req, res) => {
  try {
    let { name, category } = req.body;
    const userId = req.user._id;
    const workspaceId = req.user.defaultWorkspaceId;

    let categoryExist = await categoryModel.findOne({ name: category, workspaceId });
    if (!categoryExist) {
      return res.status(404).json({ message: 'Category not found', result: false });
    }

    let strategy = await strategyModel.findOne({ name, workspaceId });
    if (strategy) {
      return res.status(409).json({ message: 'Strategy already exists', result: false });
    }

    strategy = new strategyModel({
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
    let { name, category } = req.body;
    const userId = req.user._id;
    const workspaceId = req.user.defaultWorkspaceId;
    const strategyId = req.params.id;

    let categoryExist = await categoryModel.findOne({ name: category, workspaceId });
    if (!categoryExist) {
      return res.status(404).json({ message: 'Category not found', result: false });
    }

    let strategy = await strategyModel.findOne({ _id: strategyId, workspaceId });
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    strategy.name = name;
    strategy.category = category;
    strategy.categoryId = categoryExist._id;
    strategy = await strategy.save();

    return res.status(200).json({ message: 'Strategy updated successfully', result: strategy });

  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const deleteEmailStrategy = async (req, res) => {
  try {
    const workspaceId = req.user.defaultWorkspaceId;
    const strategyId = req.params.id;

    let strategy = await strategyModel.findOne({ _id: strategyId, workspaceId });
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
    emailStrategies = emailStrategies.map(strategy => {
      return {
        _id: strategy._id,
        name: strategy.name,
        category: strategy.category,
        createdAt: strategy.createdAt,
        updatedAt: strategy.updatedAt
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
    let strategy = await strategyModel.findOne({ _id: strategyId, workspaceId: workspaceId }).populate('emailIds');
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    return res.status(200).json({ message: 'Strategy fetched successfully', result: strategy });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const startEmailStrategy = async (req, res) => {
  try {
    const strategyId = req.params.id;
    const workspaceId = req.user.defaultWorkspaceId;

    let strategy = await strategyModel.findOne({ _id: strategyId, workspaceId });
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    const { clients, type } = req.body;

    // start strategy
    let strategyTask = new strategyTaskModel({
      status: 'pending',
      clients,
      type,
      strategyId,
      workspaceId
    });
    strategyTask = await strategyTask.save();

    return res.status(200).json({ message: 'Strategy tasks queued successfully', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error", result: false });
  }
}

module.exports = {
  addEmailStrategy,
  editEmailStrategy,
  deleteEmailStrategy,
  getEmailStrategies,
  getEmailStrategy,
  startEmailStrategy
}
