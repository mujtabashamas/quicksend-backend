const CONSTANTS = require("../constants");
const strategyModel = require('../models/strategy.model');
const categoryModel = require('../models/category.model');
const emailModel = require('../models/email.model');
const senderEmailModel = require('../models/senderEmail.model');
const strategyTaskModel = require('../models/strategyTask.model');
const emailTaskModel = require('../models/emailTask.model');

const createSingleEmailTasks = async (clientName, customerEmail, type, strategy, senderEmail, category, emailTemplate) => {
  try {
    let emailTask = new emailTaskModel({
      clientName: clientName,
      customerEmail: customerEmail,
      strategyName: strategy.name,
      category: category.name,
      type: type,
      senderEmail: senderEmail.address,
      shipInDays: emailTemplate.shipInDays,
      emailId: emailTemplate._id,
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

const createBatchEmailTasks = async (clients, type, strategy, senderEmail, category, emailTemplate) => {
  try {
    let emailTask = new emailTaskModel({
      clients: clients,
      strategyName: strategy.name,
      category: category.name,
      type: type,
      emailId: emailTemplate._id,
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

const checkStrategyTasks = async () => {
  try {
    console.log("runnng")
    let strategyTasks = await strategyTaskModel.find({ status: "pending" });
    console.log(`[+] - ${strategyTasks.length} strategy tasks found`)
    if (strategyTasks.length > 0) {
      for (let i = 0; i < strategyTasks.length; i++) {
        let task = strategyTasks[i];

        await strategyTaskModel.updateOne({ _id: task._id }, { status: "running" });

        let strategy = await strategyModel.findById(task.strategyId);
        if (strategy) {
          let category = await categoryModel.findById(strategy.categoryId);
          if (category) {
            let senderEmail = await senderEmailModel.findById(category.senderEmailId);
            if (senderEmail) {

              let emailTemplates = await emailModel.find({ strategyId: task.strategyId });
              console.log(`[+] - ${emailTemplates.length} email templates found`);
              if (emailTemplates.length > 0) {
                for (let j = 0; j < emailTemplates.length; j++) {
                  let emailTemplate = emailTemplates[j];

                  if (task.type === "single") {
                    for (let k = 0; k < task.clients.length; k++) {
                      let client = task.clients[k];

                      let result = await createSingleEmailTasks(client.clientName, client.customerEmail, task.type, strategy, senderEmail, category, emailTemplate);
                      if (result) {
                        // log success
                        console.log("Single Email task created successfully");
                      } else {
                        console.log('Error creating email task');
                        // log error
                      }
                    }
                  } else if (task.type === "batch") {
                    let result = await createBatchEmailTasks(task.clients, task.type, strategy, senderEmail, category, emailTemplate);
                    if (result) {
                      // log success
                      console.log("Batch Email task created successfully");
                    } else {
                      console.log('Error creating email task');
                      // log error
                    }
                  } else {
                    console.log(`Task type not defined: ${task.type}`);
                  }
                }

                // mark complete
                await strategyTaskModel.updateOne({ _id: task._id }, { status: "completed" });
              }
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
  checkStrategyTasks
}