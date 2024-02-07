const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addEmailToStrategy,
  editStrategyEmail,
  removeEmailFromStrategy,
  getEmail
} = require('../controllers/email.controller');

router.post('/', authorization, addEmailToStrategy);
router.get('/:id', authorization, getEmail);
router.put('/:id', authorization, editStrategyEmail);
router.delete('/:id', authorization, removeEmailFromStrategy);

module.exports = router;