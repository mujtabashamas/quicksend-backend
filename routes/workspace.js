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
  getCategories,
  addSupport
} = require('../controllers/workspace.controller');

router.post('/users', authorization, addUsersToWorkspace);
router.get('/users', authorization, getWorkspaceUsers);
router.delete('/users/:userId', authorization, removeUserFromWorkspace);

router.post('/sender-email', authorization, addSenderEmail);
router.get('/sender-email', authorization, getSenderEmails);
router.delete('/sender-email/:senderEmailId', authorization, removeSenderEmail);

router.post('/category', authorization, addorEditCategory);
router.get('/category', authorization, getCategories);

router.post('/support', addSupport);

module.exports = router;