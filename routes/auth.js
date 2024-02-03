const CONSTANTS = require('../constants');
const express = require('express');
const router = express.Router();
const passport = require("passport");
const authorization = require('../middlewares/authorization');
const { check } = require('express-validator');
const jwt = require("jsonwebtoken");

const {
  login,
  register,
  checkRefreshToken,
  checkToken,
  updateAuthPassword,
  verifyEmail,
  resendEmail,
  forgetPassword,
  resetPassword
} = require('../controllers/auth.controller');

router.post('/register', [
  check('email', 'Valid email require').isEmail(),
  check('password', 'Enter password atleat 6 character long').isLength({
    min: 6,
  }),
], register);

//SignIn
router.post('/login', [
  check('email', 'Valid email require').isEmail(),
  check('password', 'Enter password atleat 6 character long').isLength({
    min: 6,
  }),
], login);

router.get('/check', authorization, checkToken);
router.post('/password', authorization, updateAuthPassword);
router.post('/refresh-token', checkRefreshToken);

router.get('/verify', verifyEmail);
router.post('/resend-verification', authorization, resendEmail);

router.post('/forget-password', forgetPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
