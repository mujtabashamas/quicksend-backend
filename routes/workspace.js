const express = require('express');
const router = express.Router();
const authorization = require('../middlewares/authorization');

const {
  addUsersToWorkspace,
  getWorkspaceUsers,
  removeUserFromWorkspace,
  addSenderEmail,
  getSenderEmails,
  verifySenderEmail,
  verifySenderEmailDomain,
  verifySenderEmailApp,
  removeSenderEmail,
  addCategory,
  editCategory,
  getCategories,
  deleteCategory,
  addSupport
} = require('../controllers/workspace.controller');

router.post('/users', authorization, addUsersToWorkspace);
router.get('/users', authorization, getWorkspaceUsers);
router.delete('/users/:id', authorization, removeUserFromWorkspace);

router.post('/sender-email', authorization, addSenderEmail);
router.get('/sender-email', authorization, getSenderEmails);
router.post('/sender-email/verify/:id', authorization, verifySenderEmailDomain);
router.delete('/sender-email/:id', authorization, removeSenderEmail);
router.get('/verify-email', verifySenderEmail);
router.post('/verify-email', verifySenderEmailApp);

router.post('/category', authorization, addCategory);
router.put('/category/:id', authorization, editCategory);
router.get('/category', authorization, getCategories);
router.delete('/category/:id', authorization, deleteCategory);

router.post('/support', addSupport);

module.exports = router;