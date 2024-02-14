const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  getEmailStrategyAnalytics,
  getEmailStrategyClients,
  deactivateTasks
} = require('../controllers/analytics.controller');

router.get('/', authorization, getEmailStrategyAnalytics);
router.get('/clients', authorization, getEmailStrategyClients);
router.put('/deactivate', authorization, deactivateTasks);

module.exports = router;