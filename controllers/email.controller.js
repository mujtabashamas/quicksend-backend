const workspaceModel = require('../models/workspace.model');
const emailModel = require('../models/email.model');
const EmailCategoryModel = require('../models/emailCategory.model');
const emailStrategyModel = require('../models/emailStrategy.model');

const addEmailToStrategy = async (req, res) => {
  const { subject, body, attachments, sentDate, emailStrategyId } = req.body;

  try {
    let strategy = await emailStrategyModel.findById(emailStrategyId);
    if (!strategy) {
      return res.status(404).json({ message: 'Strategy not found', result: false });
    }

    let email = new emailModel({

    })

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Internal server error', result: false });

  }
}