const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addEmailToStrategy,
  editStrategyEmail,
  removeEmailFromStrategy
} = require('../controllers/email.controller');

router.post('/', authorization, addEmailToStrategy);
router.put('/', authorization, editStrategyEmail);
router.delete('/:id', authorization, removeEmailFromStrategy);

module.exports = router;