const CONSTANTS = require("../constants");
const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const emailModel = require('../models/email.model');
const senderEmailModel = require('../models/senderEmail.model');
const strategyTaskModel = require('../models/strategyTask.model');
const emailTaskModel = require('../models/emailTask.model');

const { sendResendEmail, sendResendBatchEmails } = require("./resend.service")

const sendSingleResendEmail = async (from, to, subject, body, attachments) => {
  try {
    let emailData = {
      from,
      to,
      subject,
      html: body,
    };

    if (attachments) {
      if (attachments.length > 0) {
        emailData.attachments = attachments;
      }
    }

    console.log(emailData)

    let result = await sendResendEmail(emailData);
    if (!result) {
      //log error
      return false;
    }

    return result;
  } catch (err) {
    console.log(err);
    return false;
  }
}

const sendBatchResendEmail = async (emailsData) => {
  try {
    let result = await sendResendBatchEmails(emailsData);
    if (!result) {
      //log error
      return false;
    }

    return result;
  } catch (err) {
    console.log(err);
    return false;
  }
}

const checkSingleEmailTasks = async () => {
  try {
    let emailTask = await emailTaskModel.find({ emailStatus: "pending", status: "active", type: "single" });
    console.log(`[+] - ${emailTask.length} single email tasks found`);
    if (emailTask.length > 0) {
      for (let i = 0; i < emailTask.length; i++) {
        let task = emailTask[i];

        // check if toShipDate date has passed the current date
        let currentDate = new Date();
        let toShipDate = new Date(task.toShipDate);
        if (toShipDate.getTime() <= currentDate.getTime()) {

          await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "running" });

          let from = `${task.clientName} <${task.senderEmail}>`;
          let to = task.customerEmail;
          let subject = '';
          let body = '';
          let attachments = '';

          let email = await emailModel.findById(task.emailId);
          if (email) {
            subject = email.subject;
            body = email.body;
            attachments = email.attachments;

            let sent = await sendSingleResendEmail(from, to, subject, body, attachments);
            if (sent) {
              await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "completed", resendResult: sent });
            } else {
              await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "failed", resendResult: sent });
            }
          }
        } else {
          console.log('toShipDate date has not passed the current date');
        }
      }
    }

    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
};

const checkBatchEmailTasks = async () => {
  try {
    let emailTask = await emailTaskModel.find({ emailStatus: "pending", status: "active", type: "batch" });
    if (emailTask.length > 0) {
      for (let i = 0; i < emailTask.length; i++) {
        let task = emailTask[i];

        // check if toShipDate date has passed the current date
        let currentDate = new Date();
        let toShipDate = new Date(task.toShipDate);
        if (toShipDate.getTime() <= currentDate.getTime()) {

          await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "running" });

          let emailsData = [];

          let email = await emailModel.findById(task.emailId);
          if (email) {
            for (let i = 0; i < task.clients; i++) {
              let client = task.clients[i];
              let emailData = {
                from: `${client.clientName} <${task.senderEmail}>`,
                to: client.customerEmail,
                subject: email.subject,
                html: email.body
              }
              emailsData.push(emailData);
            }

            let sent = await sendBatchResendEmail(emailsData);
            if (sent) {
              await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "completed", resendResult: sent });
            } else {
              await emailTaskModel.updateOne({ _id: task._id }, { emailStatus: "failed", resendResult: sent });
            }
          }
        }
      }
    }

    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
};

module.exports = {
  checkSingleEmailTasks,
  checkBatchEmailTasks
}