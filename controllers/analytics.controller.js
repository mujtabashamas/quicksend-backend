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
    const { category, strategy, client, page, limit } = req.query;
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

    // filter for matching clients regex based case insenstive
    if (typeof client !== "undefined" && client !== "") {
      let regex = new RegExp(client, 'i');
      totalTasks = totalTasks.filter(task => {
        return regex.test(task.clientName) || regex.test(task.customerEmail);
      });
    }

    // sort based on toShipDate
    totalTasks = totalTasks.sort((a, b) => {
      return new Date(a.toShipDate) - new Date(b.toShipDate);
    });

    let emailSent = totalTasks.filter(task => task.emailStatus === "completed");
    // month wise graph total counts, month wise count format [{name:"jan", uv:100}]
    let graphData = emailSent.reduce((acc, task) => {
      let month = new Date(task.toShipDate).toLocaleString('default', { month: 'short' });
      let index = acc.findIndex(item => item.name === month);
      if (index !== -1) {
        acc[index].uv++;
      } else {
        acc.push({ name: month, uv: 1 });
      }
      return acc;
    }, []);

    let graph = {
      count: emailSent.length,
      data: graphData
    }

    let count = totalTasks.length;
    let totalPages = Math.ceil(count / limit);
    let startIndex = (page - 1) * limit;
    let endIndex = page * limit;
    let tasks = totalTasks.slice(startIndex, endIndex);

    return res.status(200).json({
      message: 'Email Tasks fetched successfully',
      result: {
        tasks,
        count,
        limit: parseInt(limit),
        pages: parseInt(totalPages),
        page: parseInt(page),
        graph
      }
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error", result: false });
  }
};

const getEmailStrategyClients = async (req, res) => {
  try {
    const { page, limit } = req.query;
    let workspaceId = req.user.defaultWorkspaceId;

    let singleTasks = await emailTaskModel.find({ workspaceId, type: "single" });
    let batchTasks = await emailTaskModel.find({ workspaceId, type: "batch" });

    let totalClients = singleTasks.map(task => {
      return {
        category: task.category,
        clientName: task.clientName,
        customerEmail: task.customerEmail
      };
    });

    for (let i = 0; i < batchTasks.length; i++) {
      let task = batchTasks[i];
      for (let j = 0; j < task.clients.length; j++) {
        let client = task.clients[j];
        // check if cleint already exists
        let exists = totalClients.some(client => (client.clientName === client.clientName && client.customerEmail === client.customerEmail));
        if (!exists) {
          totalClients.push({
            category: task.category,
            clientName: client.clientName,
            customerEmail: client.customerEmail
          });
        }
      }
    }

    let count = totalClients.length;
    let totalPages = Math.ceil(count / limit);
    let startIndex = (page - 1) * limit;
    let endIndex = page * limit;
    let clients = totalClients.slice(startIndex, endIndex);

    return res.status(200).json({
      message: 'Email Tasks fetched successfully',
      result: {
        clients,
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

const deactivateTasks = async (req, res) => {
  try {
    const { taskIds } = req.body;
    let workspaceId = req.user.defaultWorkspaceId;

    let tasks = await strategyTaskModel.updateMany({ _id: { $in: taskIds }, workspaceId }, { status: "inactive" });

    return res.status(200).json({
      message: 'Tasks deactivated successfully',
      result: true
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error", result: false });
  }
}

module.exports = {
  getEmailStrategyAnalytics,
  getEmailStrategyClients,
  deactivateTasks
}
