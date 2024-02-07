const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addUsersToWorkspace,
  getWorkspaceUsers,
  removeUserFromWorkspace,
  addSenderEmail,
  getSenderEmails,
  removeSenderEmail,
  addorEditCategory,
  getCategories
} = require('../controllers/workspace.controller');

router.post('/workspace/users', authorization, addUsersToWorkspace);
router.get('/workspace/users', authorization, getWorkspaceUsers);
router.delete('/workspace/users/:userId', authorization, removeUserFromWorkspace);

router.post('/workspace/sender-email', authorization, addSenderEmail);
router.get('/workspace/sender-email', authorization, getSenderEmails);
router.delete('/workspace/sender-email/:id', authorization, removeSenderEmail);

router.post('/workspace/category', authorization, addorEditCategory);
router.get('/workspace/category', authorization, getCategories);

module.exports = router;