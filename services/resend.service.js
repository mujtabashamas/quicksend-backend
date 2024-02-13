const CONSTANTS = require("../constants");
const { Resend } = require('resend');

const resend = new Resend(CONSTANTS.RESEND_API_KEY);

const formatEmailData = (emailData) => {
  let email = {
    from: emailData.from,
    to: emailData.to, // can be an array
    subject: emailData.subject,
  }

  if (emailData.hasOwnProperty("cc")) {
    email.cc = emailData.cc;
  }

  if (emailData.hasOwnProperty("bcc")) {
    email.bcc = emailData.bcc;
  }

  if (emailData.hasOwnProperty("html")) {
    email.html = emailData.html;
  }

  if (emailData.hasOwnProperty("text")) {
    email.text = emailData.text;
  }

  if (emailData.hasOwnProperty("attachments")) {
    email.attachments = emailData.attachments;
  }

  if (emailData.hasOwnProperty("tags")) {
    email.tags = emailData.tags;
  }

  if (emailData.hasOwnProperty("headers")) {
    email.headers = emailData.headers;
  }

  return email;
}

const sendResendEmail = async (emailData) => {
  try {
    const resendEmail = formatEmailData(emailData);

    const { data, error } = await resend.emails.send(resendEmail);
    if (error) {
      // log error
      console.log(error);
      return {
        status: false,
        result: error
      };
    }

    //console.log(data);

    return {
      status: true,
      result: data
    };
  } catch (err) {
    console.log(err);
    return {
      status: false,
      result: null
    };
  }
}

const sendResendBatchEmails = async (emailData) => {
  try {
    const resendEmails = emailData.map(email => formatEmailData(email));

    const { data, error } = await resend.batch.send(resendEmails);
    if (error) {
      // log error
      console.log(error);
      return {
        status: false,
        result: error
      };
    }

    //console.log(data);

    return {
      status: true,
      result: data
    };
  } catch (err) {
    console.log(err);
    return {
      status: false,
      result: null
    };
  }
}

const addResendDomain = async (domain) => {
  try {
    const { data, error } = await resend.domains.create({ name: domain });
    if (error) {
      // log error
      console.log(error);
      return error;
    }

    //console.log(data);

    return data;
  } catch (err) {
    console.log(err);
    return null;
  }
}

const getResendDomain = async (domainId) => {
  try {
    const { data, error } = await resend.domains.get(domainId);
    if (error) {
      console.log(error);
      return error;
    }

    //console.log(data);

    return data;
  } catch (err) {
    console.log(err);
    return null;
  }
}

const verifyResendDomain = async (domainId) => {
  try {
    const { data, error } = await resend.domains.verify(domainId);
    if (error) {
      console.log(error);
      return error;
    }

    //console.log(data);
    return data;
  } catch (err) {
    console.log(err);
    return null;
  }
}

const deleteResendDomain = async (domainId) => {
  try {
    const { data, error } = await resend.domains.remove(domainId);
    if (error) {
      console.log(error);
      return error;
    }

    //console.log(data);
    return data;
  } catch (err) {
    console.log(err);
    return null;
  }
}

module.exports = {
  sendResendEmail,
  sendResendBatchEmails,
  addResendDomain,
  getResendDomain,
  verifyResendDomain,
  deleteResendDomain
}