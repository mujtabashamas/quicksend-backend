const workspaceModel = require('../models/workspace.model');
const emailModel = require('../models/email.model');
const categoryModel = require('../models/category.model');
const strategyModel = require('../strategy.model');

const addEmailToStrategy = async (req, res) => {
  const { subject, body, attachments, sentDate, strategyId } = req.body;

  try {
    let strategy = await strategyModel.findById(strategyId);
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    let email = new emailModel({
      subject,
      body,
      attachments,
      sentDate,
      sstrategyId: strategyId,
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