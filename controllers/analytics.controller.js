const CONSTANTS = require("../constants");
const strategyTaskModel = require('../models/strategyTask.model');
const emailTaskModel = require('../models/emailTask.model');

const formatClient = (task, clientName, customerEmail) => {
  return {
    _id: task._id,
    status: task.status,
    strategyName: task.strategyName,
    category: task.category,
    clientName: clientName,
    customerEmail: customerEmail,
    type: task.type,
    toShipDate: task.toShipDate,
    emailStatus: task.emailStatus,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt
  };
}

const getEmailStrategyAnalytics = async (req, res) => {
  try {
    const { category, strategy, page, limit } = req.query;
    let workspaceId = req.user.defaultWorkspaceId;

    let searchObject = {};
    if (typeof category !== "undefined" && category !== "") {
      searchObject.category = category;
    }

    if (typeof strategy !== "undefined" && strategy !== "") {
      searchObject.strategyName = strategy;
    }

    let singleTasks = await emailTaskModel.find({ workspaceId, type: "single", ...searchObject });
    let batchTasks = await emailTaskModel.find({ workspaceId, type: "batch", ...searchObject });

    let totalTasks = singleTasks.map(task => {
      return formatClient(task, task.clientName, task.customerEmail);
    });

    for (let i = 0; i < batchTasks.length; i++) {
      let task = batchTasks[i];
      for (let j = 0; j < task.clients.length; j++) {
        let client = task.clients[j];
        totalTasks.push(formatClient(task, client.clientName, client.customerEmail));
      }
    }

    // sort based on toShipDate
    totalTasks = totalTasks.sort((a, b) => {
      return new Date(a.toShipDate) - new Date(b.toShipDate);
    });

    // get all unique clients
    let clients = totalTasks.reduce((acc, task) => {
      if (!acc.some(client => client.clientName === task.clientName)) {
        acc.push({
          clientName: task.clientName,
          customerEmail: task.customerEmail
        });
      }
      return acc;
    }, []);

    let emailSent = totalTasks.filter(task => task.emailStatus === "completed").length;
    let count = totalTasks.length;
    let totalPages = Math.ceil(count / limit);
    let startIndex = (page - 1) * limit;
    let endIndex = page * limit;
    let tasks = totalTasks.slice(startIndex, endIndex);

    return res.status(200).json({
      message: 'Email Tasks fetched successfully',
      result: {
        clients,
        tasks,
        emailSentCount: emailSent,
        count,
        limit: parseInt(limit),
        pages: parseInt(totalPages),
        page: parseInt(page)
      }
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error", result: false });
  }
};

module.exports = {
  getEmailStrategyAnalytics
}
