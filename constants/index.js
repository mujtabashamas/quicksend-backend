require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

const SMTP_HOSTNAME = process.env.SMTP_HOSTNAME;
const SMTP_PORT = parseInt(process.env.SMTP_PORT);
const SMTP_USERNAME = process.env.SMTP_USERNAME;
const SMTP_PASSWORD = process.env.SMTP_PASSWORD;
const SMTP_SECURE = (process.env.SMTP_SECURE === "true");
const SMTP_FROM = process.env.SMTP_FROM;

const APP_NAME = process.env.APP_NAME;
const APP_URL = process.env.APP_URL;
const APP_VERIFY_EMAIL_REDIRECT_URL = process.env.APP_VERIFY_EMAIL_REDIRECT_URL;
const APP_LOGO = process.env.APP_LOGO;
const APP_BACKEND_URL = process.env.APP_BACKEND_URL;

const TOKEN_SECRET = process.env.TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const TOKEN_EXPIRY = process.env.TOKEN_EXPIRY;
const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY;

const RESEND_API_KEY = process.env.RESEND_API_KEY;

const S3_CONFIG = {
  accessKeyId: process.env.BACKBLAZE_ACCESS_KEY_ID,
  secretAccessKey: process.env.BACKBLAZE_SECRET_ACCESS_KEY,
  region: process.env.BACKBLAZE_REGION,
  endpoint: process.env.BACKBLAZE_ENDPOINT,
  bucketName: process.env.BACKBLAZE_BUCKET_NAME,
  bucketUrl: process.env.BACKBLAZE_BUCKET_URL,
};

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
  SMTP_FROM,
  APP_NAME,
  APP_URL,
  APP_VERIFY_EMAIL_REDIRECT_URL,
  APP_LOGO,
  APP_BACKEND_URL,
  RESEND_API_KEY,
  S3_CONFIG
}