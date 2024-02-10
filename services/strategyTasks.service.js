const CONSTANTS = require("../constants");
const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const emailModel = require('../models/email.model');
const senderEmailModel = require('../models/senderEmail.model');
const strategyTaskModel = require('../models/strategyTask.model');
const emailTaskModel = require('../models/emailTask.model');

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

const createEmailTasks = async (clientName, customerEmail, strategy, senderEmail, category, emailTemplate) => {
  try {
    let emailTask = new emailTaskModel({
      clientName: clientName,
      customerEmail: customerEmail,
      strategyName: strategy.name,
      category: category.name,
      senderEmail: senderEmail.address,
      shipInDays: emailTemplate.shipInDays,
      toShipDate: new Date(Date.now() + emailTemplate.shipInDays * 24 * 60 * 60 * 1000),
      senderEmailId: senderEmail._id,
      categoryId: category._id,
      strategyId: strategy._id,
      workspaceId: strategy.workspaceId
    });

    emailTask = await emailTask.save();

    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
}

(async () => {

  while (true) {
    // get all pending tasks
    let strategyTasks = await strategyTaskModel.find({ status: "pending" });
    if (strategyTasks.length > 0) {
      for (let i = 0; i < strategyTasks.length; i++) {
        let task = strategyTasks[i];

        await strategyTaskModel.updateOne({ _id: task._id }, { status: "running" });

        let strategy = await strategyModel.findById(task.strategyId);
        if (strategy) {
          let category = await categoryModel.findById(task.categoryId);
          if (category) {
            let senderEmail = await senderEmailModel.findById(task.senderEmailId);

            let emailTemplates = await emailModel.find({ strategyId: task.strategyId });
            if (emailTemplates.length > 0) {

              for (let j = 0; j < task.clients.length; j++) {
                let client = task.clients[j];

                for (let i = 0; i < emailTemplates.length; i++) {
                  let emailTemplate = emailTemplates[i];

                  let result = await createEmailTasks(client.clientName, client.customerEmail, strategy, senderEmail, category, emailTemplate);
                  if (result) {
                    // log success
                    console.log("Email task created successfully");
                  } else {
                    console.log('Error creating email task');
                    // log error
                  }
                }
              }
            }
          }
        }

      }
    }

    // interval for 5 seconds
    await sleep(5000);
  }

})();