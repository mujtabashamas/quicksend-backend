const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addEmailStrategy,
  editEmailStrategy,
  deleteEmailStrategy,
  getEmailStrategies,
  getEmailStrategy,
  startEmailStrategy,
} = require('../controllers/strategy.controller');

router.post('/', authorization, addEmailStrategy);
router.put('/:id', authorization, editEmailStrategy);
router.delete('/:id', authorization, deleteEmailStrategy);
router.get('/', authorization, getEmailStrategies);
router.get('/:id', authorization, getEmailStrategy);
router.post('/start/:id', authorization, startEmailStrategy);

module.exports = router;