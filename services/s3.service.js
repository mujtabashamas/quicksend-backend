// Load the SDK and UUID
const CONSTANTS = require('../constants');
const AWS = require('aws-sdk');

var s3 = null;

function initS3() {
  let s3config = {};
  s3config.accessKeyId = CONSTANTS.S3_CONFIG.accessKeyId;
  s3config.secretAccessKey = CONSTANTS.S3_CONFIG.secretAccessKey;
  s3config.region = CONSTANTS.S3_CONFIG.region;
  s3config.endpoint = CONSTANTS.S3_CONFIG.endpoint;

  let credentials = new AWS.Config(s3config);
  AWS.config = credentials;

  let ep = new AWS.Endpoint(s3config.endpoint);
  s3 = new AWS.S3({ endpoint: ep });
}

// Bucket Functions
async function listBuckets() {
  var params = {};
  try {
    const result = await s3.listBuckets(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function createBucket(bucketName) {
  var params = { Bucket: bucketName };
  try {
    const result = await s3.createBucket(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function deleteBucket(bucketName) {
  var params = { Bucket: bucketName };
  try {
    const result = await s3.deleteBucket(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Bucket Object/File Functions
async function getObject(bucketName, fileName) {
  var params = { Bucket: bucketName, Key: fileName };
  try {
    const result = await s3.getObject(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function listObjects(bucketName, limit) {
  var params = { Bucket: bucketName, MaxKeys: limit };
  try {
    const result = await s3.listObjects(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function uploadObject(bucketName, fileName, fileData, contentType) {
  var params = { Bucket: bucketName, Key: fileName, Body: fileData };
  if (contentType) {
    params.ContentType = contentType;
  }

  try {
    const result = await s3.putObject(params).promise();
    result.url = `${CONSTANTS.S3_CONFIG.bucketUrl}/${fileName}`;
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function deleteObject(bucketName, fileName) {
  var params = { Bucket: bucketName, Key: fileName };
  try {
    const result = await s3.deleteObject(params).promise();
    return result;
  } catch (err) {
    console.error(err);
    return null;
  }
}

module.exports = {
  initS3,
  getObject,
  uploadObject,
  deleteObject,
  listObjects,
  createBucket,
  deleteBucket,
  listBuckets
}