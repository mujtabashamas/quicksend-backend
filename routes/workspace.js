const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addUsersToWorkspace,
  getWorkspaceUsers,
  removeUserFromWorkspace
} = require('../controllers/workspace.controller');

router.post('/workspace/users', authorization, addUsersToWorkspace);
router.get('/workspace/users', authorization, getWorkspaceUsers);
router.delete('/workspace/users/:userId', authorization, removeUserFromWorkspace);

module.exports = router;