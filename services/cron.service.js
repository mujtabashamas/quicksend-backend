const CONSTANTS = require("../constants");
const cron = require('node-cron');



// Schedule a job to run every 10 mins
cron.schedule('*/10 * * * *', checkWorkers);