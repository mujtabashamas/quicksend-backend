const CONSTANTS = require("../constants");
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const { v4: uuidv4 } = require('uuid');
const {
  sendMail,
  accountCreationTemplate,
  accountResetPasswordTemplate
} = require("../services/email.service")

function addDays(date, days) {
  days = parseInt(days[0]);
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.getTime();
}

function addHours(date, hours) {
  hours = parseInt(hours);
  var result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result.getTime();
}

const register = async (req, res) => {
  const { email, password } = req.body; // JS object destructure

  try {
    if (!req.body.password) {
      return res.status(403).json({ message: 'Password  is required' });
    } else {

      let user = await userModel.findOne({ email: email });
      if (user) {
        return res
          .status(403)
          .json({ message: 'User already exist with this email', result: false });
      }

      let code = uuidv4();
      user = new userModel({
        email: email,
        code,
        password,
        role: "user"
      });
      user = await user.save();

      const payload = {
        user: {
          _id: user._id,
        },
      };
      const accessToken = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
        expiresIn: CONSTANTS.TOKEN_EXPIRY,
      });
      const refreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

      let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
      let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

      let verifyLink = `${CONSTANTS.APP_BACKEND_URL}/api/auth/verify?code=${code}`;
      console.log(verifyLink);
      let template = accountCreationTemplate("Account Created", email, verifyLink)
      await sendMail(user.email, "Verify Email", template);

      let result = {
        id: user._id,
        role: user.role,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        isSubscribed: user.isSubscribed,
        isBlocked: user.isBlocked,
        accessToken,
        refreshToken,
        tokenExpiry,
        refreshTokenExpiry,
      };

      return res.status(200).json({
        message: 'User signup successfully',
        result
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error", result: false });
  }
};

const login = async (req, res) => {
  // //console.log(req.body);
  const { email, password } = req.body; // JS object destructure
  try {
    // if user exist
    let user = await userModel.findOne({ email });
    //console.log(user);
    if (!user) {
      return res.status(400).json({
        message: 'Invalid Credentials!',
        result: false
      });
    }

    // check if password matches
    user.comparePassword(password, function (err, isMatch) {
      if (isMatch && !err) {
        //get webtoken
        const payload = {
          user: {
            _id: user._id,
          },
        };
        const accessToken = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
          expiresIn: CONSTANTS.TOKEN_EXPIRY,
        });
        const refreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

        let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
        let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

        let result = {
          id: user._id,
          role: user.role,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isVerified: user.isVerified,
          isSubscribed: user.isSubscribed,
          isBlocked: user.isBlocked,
          accessToken,
          refreshToken,
          tokenExpiry,
          refreshTokenExpiry,
        };

        return res.status(200).json({
          message: 'User login successfully',
          result
        });
      } else {
        return res.status(401).send({
          result: false,
          message: 'Wrong password.'
        });
      }
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error", result: false });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { code } = req.query;

    let user = await userModel.findOne({ code })
    if (!user) {
      return res.status(422).json({ message: 'User does not exists', result: false })
    }

    if (user.code !== code) {
      return res.redirect(`${process.env.APP_URL}`);
    }

    if (user.isVerified) {
      return res.redirect(`${process.env.APP_URL}`);
    }

    if (!user.isVerified) {
      user.code = null
      user.isVerified = true
      user = await user.save()
    }

    return res.redirect(`${CONSTANTS.APP_URL}`);
  } catch (err) {
    console.error(err)

    return res.redirect(`${CONSTANTS.APP_URL}`);
  }
}

const resendEmail = async (req, res) => {
  try {

    if (!req.user) {
      return res.status(404).json({ message: 'User not found', result: false })
    }

    const userId = req.user._id;
    let user = await userModel.findById(userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found', result: false })
    }

    if (user.isVerified) {
      return res.status(404).json({ message: 'User already verified', result: false })
    }

    let code = uuidv4();
    let updateUser = { code }
    user = await userModel.findByIdAndUpdate(userId, { $set: updateUser });

    let verifyLink = `${CONSTANTS.APP_URL}/api/auth/verify?code=${code}`
    console.log(verifyLink);
    let template = accountCreationTemplate('Verify Email', user.email, verifyLink);
    await sendMail(user.email, "Verify Email", template);

    return res.status(200).json({ message: 'Email verificaiton sent', result: true })
  } catch (err) {
    console.error(err)

    return res.status(404).json({ message: 'Something went wrong', result: false })
  }
}

const checkRefreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    let verified = jwt.verify(refreshToken, CONSTANTS.REFRESH_TOKEN_SECRET);
    if (!verified) {
      return res.status(401).json({ message: "Invalid Token or expired", result: false });
    }
    console.log(verified);

    let user = await userModel.findById(verified.user._id);
    if (!user) {
      return res.status(404).json({
        message: 'User Not Found',
        result: false
      });
    };

    const payload = {
      user: {
        _id: user._id,
      },
    };
    const accessToken = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
      expiresIn: CONSTANTS.TOKEN_EXPIRY,
    });
    const newRefreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

    let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
    let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

    return res.status(200).json({
      message: 'Token Refreshed',
      result: {
        accessToken,
        refreshToken: newRefreshToken,
        tokenExpiry,
        refreshTokenExpiry,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(401).json({ message: "Invalid Token or expired", result: false });
  }
}

const checkToken = async (req, res) => {
  try {
    if (req.user) {
      const user = req.user;

      let result = {
        role: user.role,
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isVerified: user.isVerified,
        isSubscribed: user.isSubscribed,
        isBlocked: user.isBlocked,
      };

      return res.status(200).json({ message: 'User', result });
    } else {
      return res.status(401).json({ message: 'Unauthorized User', result: false });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Server Error", result: false });
  }
}

const forgetPassword = async (req, res) => {
  const { email } = req.body;
  try {
    let user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found, Please check the provided email address.', result: false });
    }

    const currentTime = new Date();
    const lastUpdatedAt = user.updatedAt || user.createdAt;

    // Calculate the time elapsed since the last update in seconds
    const timeElapsedInSeconds = Math.floor((currentTime - lastUpdatedAt) / 1000);

    if (timeElapsedInSeconds < 60) {
      const secondsRemaining = 60 - timeElapsedInSeconds;
      return res.status(404).json({
        message: `Please wait for ${secondsRemaining} seconds before trying again.`,
        result: false
      });
    }

    let forgetCode = uuidv4();
    let forgetCodeExpire = addHours(new Date(), 1);
    console.log(forgetCode, forgetCodeExpire);
    let updateUser = { forgetCode, forgetCodeExpire }
    user = await userModel.findByIdAndUpdate(user._id, { $set: updateUser });

    let resetLink = `${CONSTANTS.APP_URL}/forget?code=${forgetCode}`;
    console.log(resetLink);
    let template = accountResetPasswordTemplate('Reset Password', resetLink);
    await sendMail(user.email, "Reset Password", template);

    return res.status(200).json({ message: 'Reset Password link sent', result: true })
  } catch (err) {
    console.log(err)
    return res.status(500).json({ message: 'Something went wrong', result: false })
  }
}

const resetPassword = async (req, res) => {
  const { resetCode, newPassword, confirmNewPassword } = req.body;
  try {
    let user = await userModel.findOne({ forgetCode: resetCode });
    if (!user) {
      return res.status(404).json({ message: 'Reset Code expired', result: false });
    }

    // let forgetCodeExpire = new Date(user.forgetCodeExpire);
    // if (forgetCodeExpire < new Date()) {
    //   return res.status(422).json({ message: 'Reset Code expired', result: false });
    // }

    if (newPassword !== confirmNewPassword) {
      return res.status(422).json({ message: 'New Passwords do not match', result: false });
    }

    user.password = newPassword;
    user.forgetCode = null;
    user.forgetCodeExpire = null;
    user = await user.save();

    return res.status(200).json({ message: "Password updated successfully", result: true });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Server Error!', result: false });
  }
}

const updateUserProfile = async (req, res) => {
  const { fullName, surName, email, gender, dateOfBirth } = req.body;

  let genders = ["man", "woman", "other"];
  if (!genders.includes(gender.toLowerCase())) {
    return res.status(422).json({ message: "Invalid gender value", result: false });
  }

  try {
    let user = req.user;
    user.fullName = fullName;
    user.surName = surName;
    user.email = email;
    user.gender = gender.toLowerCase();
    user.dateOfBirth = dateOfBirth;
    user = await user.save();

    let result = {
      role: user.role,
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      surName: user.surName,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
      isVerified: user.isVerified,
      isSubscribed: user.isSubscribed,
      isBlocked: user.isBlocked,
    };

    return res.status(200).json({ message: 'User Profile updated', result });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: 'Server Error!', result: false });
  }
}

const updateUserPassword = async (req, res, next) => {
  const { oldPassword, newPassword, confirmNewPassword } = req.body;
  try {
    let user = req.user;
    user.comparePassword(oldPassword, async function (err, isMatch) {
      if (isMatch && !err) {
        if (newPassword !== confirmNewPassword) {
          return res.status(422).json({ message: 'New Passwords do not match', result: false });
        }

        if (oldPassword === newPassword) {
          return res.status(422).json({ message: 'Old and new password cannot be same', result: false });
        }

        user.password = newPassword;
        user = await user.save();

        return res.status(200).json({ message: "Password updated", result: true });
      } else {
        return res.status(401).json({ message: 'Unauthorized User', result: false });
      }
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Server Error!', result: false });
  }
};

module.exports = {
  login,
  register,
  checkToken,
  checkRefreshToken,
  verifyEmail,
  resendEmail,
  forgetPassword,
  resetPassword,
  updateUserProfile,
  updateUserPassword
};
