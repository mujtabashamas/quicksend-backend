const workspaceModel = require('../models/workspace.model');
const emailModel = require('../models/email.model');
const categoryModel = require('../models/category.model');
const strategyModel = require('../models/strategy.model');

const getEmail = async (req, res) => {
  try {
    const emailId = req.params.id;
    const email = await emailModel.findOne({ _id: emailId, workspaceId: req.user.defaultWorkspaceId });
    if (!email) {
      return res.status(404).json({ message: 'Email not found', result: false });
    }

    return res.status(200).json({ message: 'Email found', result: email });
  } catch (error) {
    return res.status(500).json({ message: error.message, result: false });
  }
}

const addEmailToStrategy = async (req, res) => {
  const { subject, body, attachments, shipInDays, strategyId } = req.body;

  try {
    let strategy = await strategyModel.findById(strategyId);
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    let email = new emailModel({
      subject,
      body,
      attachments,
      shipInDays: parseInt(shipInDays),
      strategyId: strategyId,
      workspaceId: strategy.workspaceId
    });
    email = await email.save();

    strategy.emailIds.push(email._id);
    await strategy.save();

    return res.status(200).json({ message: 'Email added to strategy', result: email });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const editStrategyEmail = async (req, res) => {
  const { subject, body, attachments, shipInDays } = req.body;
  const emailId = req.params.id;
  try {

    let email = await emailModel.findById(emailId);
    if (!email) {
      return res.status(404).json({ message: 'Email not found', result: false });
    }

    if (req.user.defaultWorkspaceId.toString() !== email.workspaceId.toString()) {
      return res.status(403).json({ message: 'Unauthorized', result: false });
    }

    email.subject = subject;
    email.body = body;
    email.attachments = attachments;
    email.shipInDays = parseInt(shipInDays);
    email = await email.save();

    return res.status(200).json({ message: 'Email updated successfully', result: email });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

const removeEmailFromStrategy = async (req, res) => {
  const emailId = req.params.id;

  try {
    let email = await emailModel.findById(emailId);
    if (!email) {
      return res.status(404).json({ message: 'Email not found', result: false });
    }

    if (req.user.defaultWorkspaceId.toString() !== email.workspaceId.toString()) {
      return res.status(403).json({ message: 'Unauthorized', result: false });
    }

    let strategy = await strategyModel.findById(email.strategyId);
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    strategy.emailIds = strategy.emailIds.filter(id => id != emailId);
    await strategy.save();

    email = await email.remove();

    return res.status(200).json({ message: 'Email removed from strategy', result: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });
  }
}

module.exports = {
  addEmailToStrategy,
  editStrategyEmail,
  removeEmailFromStrategy,
  getEmail
}