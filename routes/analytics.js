const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  getEmailStrategyAnalytics
} = require('../controllers/analytics.controller');

router.get('/', authorization, getEmailStrategyAnalytics);

module.exports = router;