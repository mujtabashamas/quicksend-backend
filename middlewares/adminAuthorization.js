"use strict";

// const User = require('../models/user.model');
const passport = require("passport");
const APIError = require("../utils/APIError");
const bluebird = require("bluebird");

// handleJWT with roles
const handleJWT = (req, res, next) => async (err, user, info) => {
  const error = err || info;
  const logIn = bluebird.promisify(req.logIn);

  const apiError = new APIError(
    error ? error.message : 'Unauthorized',
    401
  );

  // log user in
  try {
    if (error || !user) {
      return res.status(401).json({ "message": "Unauthorized" });
    };
    await logIn(user, { session: false });

    if (user.role !== "admin") {
      return res.status(401).json({ "message": "Unauthorized" });
    }

    req.user = user;
    req.token = req.headers.authorization.split(' ')[1];
    return next();
  } catch (e) {
    // //console.log(e);
    return res.status(401).json({ "message": "Unauthorized" });
    // return next(apiError);
  }
};

const authorize = (req, res, next) =>
  passport.authenticate('jwt', { session: false }, handleJWT(req, res, next))(
    req,
    res,
    next
  );

module.exports = authorize;
