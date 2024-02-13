const express = require("express");
const passport = require("passport");
const mongoose = require("mongoose");
const logger = require("morgan");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const CONSTANTS = require("./constants");
const cors = require("cors");
const session = require("express-session");
const path = require("path");
require('./constants/passport');

const authRoute = require("./routes/auth");
const strategyRoute = require("./routes/strategy");
const workspaceRoute = require("./routes/workspace");
const emailRoute = require("./routes/email");
const analyticsRoute = require("./routes/analytics");

const app = express();

mongoose.set('strictQuery', true);
mongoose
  .connect(CONSTANTS.MONGODB_URI)
  .then(
    () => {
      console.log("Mongo Connected");
      require('./services/cron.service');
    },
    (err) => {
      /** handle initial connection error */
      console.log(err);
      process.exit(1);
    }
  );

// support parsing of application/json type post data
app.use(bodyParser.json({ limit: "20mb" }));

//support parsing of application/x-www-form-urlencoded post data
app.use(
  bodyParser.urlencoded({
    limit: "20mb",
    extended: true,
  })
);

app.use(cookieParser());
app.use(logger("dev"));
app.use(
  session({
    secret: CONSTANTS.TOKEN_SECRET,
    resave: true,
    saveUninitialized: true,
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  cors({
    credentials: true,
  })
);

app.use('/api/auth', authRoute);
app.use('/api/workspace', workspaceRoute);
app.use('/api/strategy', strategyRoute);
app.use('/api/strategy/emails', emailRoute);
app.use('/api/analytics', analyticsRoute);

module.exports = app;
