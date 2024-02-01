const CONSTANTS = require("./index");
const passport = require("passport");
const passportJwt = require("../services/passport");

// **********************************Facebook Login*******************************************
passport.serializeUser(function (user, done) {
  done(null, user);
});

passport.deserializeUser(function (obj, done) {
  done(null, obj);
});

passport.use("jwt", passportJwt.jwt);
