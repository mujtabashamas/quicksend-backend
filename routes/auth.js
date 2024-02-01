const CONSTANTS = require('../constants');
const express = require('express');
const router = express.Router();
const passport = require("passport");
const authorization = require('../middlewares/authorization');
const { check } = require('express-validator');
const jwt = require("jsonwebtoken");

const {
  signin,
  signup,
  checkRefreshToken,
  checkToken,
  updateAuthPassword,
  verifyEmail,
  resendEmail
} = require('../controllers/auth.controller');

function addDays(date, days) {
  days = parseInt(days[0]);
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.getTime();
}

router.post('/signup', [
  check('email', 'Valid email require').isEmail(),
  check('password', 'Enter password atleat 6 character long').isLength({
    min: 6,
  }),
], signup);

//SignIn
router.post('/signin', [
  check('email', 'Valid email require').isEmail(),
  check('password', 'Enter password atleat 6 character long').isLength({
    min: 6,
  }),
], signin);

router.get('/check', authorization, checkToken);
router.post('/password', authorization, updateAuthPassword);
router.post('/refresh-token', checkRefreshToken);

router.get('/verify', verifyEmail);
router.post('/resend-verification', authorization, resendEmail);

module.exports = router;
