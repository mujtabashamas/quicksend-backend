require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

const SMTP_HOSTNAME = process.env.SMTP_HOSTNAME;
const SMTP_PORT = parseInt(process.env.SMTP_PORT);
const SMTP_USERNAME = process.env.SMTP_USERNAME;
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const SMTP_SECURE = (process.env.SMTP_SECURE === "true");
const SMTP_FROM_EMAIL = process.env.SMTP_FROM_EMAIL;

const APP_NAME = process.env.APP_NAME;
const APP_URL = process.env.APP_URL;
const APP_LOGO = process.env.APP_LOGO;
const APP_CHECKOUT_RETURN_URL = process.env.APP_CHECKOUT_RETURN_URL;

const TOKEN_SECRET = process.env.TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const TOKEN_EXPIRY = process.env.TOKEN_EXPIRY;
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY;

module.exports = {
  TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
  TOKEN_EXPIRY,
  REFRESH_TOKEN_EXPIRY,
  MONGODB_URI,
  SMTP_HOSTNAME,
  SMTP_PASSWORD,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USERNAME,
  SMTP_FROM_EMAIL,
  APP_NAME,
  APP_URL,
  APP_LOGO,
  APP_CHECKOUT_RETURN_URL,
}