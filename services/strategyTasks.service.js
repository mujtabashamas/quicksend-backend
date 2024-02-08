const CONSTANTS = require("../constants");
const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const emailModel = require('../models/email.model');
const senderEmailModel = require('../models/senderEmail.model');
const strategyTaskModel = require('../models/strategyTask.model');

const { sendResendEmail } = require("./resend.service")

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const startSendingEmails = async (strategyId, clients, senderEmail) => {
  try {
    let emails = await emailModel.find({ strategyId });
    if (emails.length === 0) {
      return false;
    }

    clients = clients.map(client => client.email);

    for (let i = 0; i < emails.length; i++) {
      let email = emails[i];

      let emailData = {
        from: senderEmail,
        to: clients,
        subject: email.subject,
        html: email.body,
        attachments: email.attachments,
      }

      let result = await sendResendEmail(emailData);
      if (!result) {
        //log error
      }
    }

    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}

(async () => {

  while (true) {
    // get all pending tasks
    let activeStrategies = await strategyModel.find({ status: "active", taskStatus: "pending" });
    if (activeStrategies.length > 0) {
      for (let i = 0; i < activeStrategies.length; i++) {
        let strategy = activeStrategies[i];
        await strategyTaskModel.updateMany({ strategyId: strategy._id }, { taskStatus: "running" });
        let category = await categoryModel.findById(strategy.categoryId);
        if (!category) {
          return false;
        }

        let senderEmail = await senderEmailModel.findById(category.senderEmailId);
        if (!senderEmail) {
          return false;
        }

        let emailSent = await startSendingEmails(strategy._id, clients, senderEmail);
      }
    }

    // interval for 5 seconds
    await sleep(5000);
  }

})();