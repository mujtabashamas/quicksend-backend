const CONSTANTS = require("../constants");
const cron = require('node-cron');

const { checkStrategyTasks } = require('./strategyTask.service');
const { checkSingleEmailTasks, checkBatchEmailTasks } = require('./emailTask.service');

let strategyTaskRunning = false;
let singleEmailTaskRunning = false;
let batchEmailTaskRunning = false;

function scheduleStrategyTask() {
  if (!strategyTaskRunning) {
    strategyTaskRunning = true;
    checkStrategyTasks(() => {
      strategyTaskRunning = false;
    });
  }
}

function scheduleSingleEmailTask() {
  if (!singleEmailTaskRunning) {
    singleEmailTaskRunning = true;
    checkSingleEmailTasks(() => {
      singleEmailTaskRunning = false;
    });
  }
}

function scheduleBatchEmailTask() {
  if (!batchEmailTaskRunning) {
    batchEmailTaskRunning = true;
    checkBatchEmailTasks(() => {
      batchEmailTaskRunning = false;
    });
  }
}

// scheduleStrategyTask()

scheduleSingleEmailTask();

// Schedule a job to run every 1 min
// cron.schedule('*/1 * * * *', scheduleStrategyTask);
// cron.schedule('*/1 * * * *', scheduleSingleEmailTask);
// cron.schedule('*/1 * * * *', scheduleBatchEmailTask);