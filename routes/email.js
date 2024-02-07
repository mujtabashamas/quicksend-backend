const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addEmailToStrategy,
  editStrategyEmail,
  removeEmailFromStrategy
} = require('../controllers/email.controller');

router.post('/', authorization, addEmailToStrategy);
router.put('/:emailId', authorization, editStrategyEmail);
router.delete('/:emailId', authorization, removeEmailFromStrategy);

module.exports = router;