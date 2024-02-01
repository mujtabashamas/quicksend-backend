const CONSTANTS = require("../constants");
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const { v4: uuidv4 } = require('uuid');

// **************************************Create New User*****************************
const signup = async (req, res) => {
  const { email, password, firstName, lastName } = req.body; // JS object destructure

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
        firstName: firstName,
        lastName: lastName,
        password,
        role: "user"
      });
      user = await user.save();

      const payload = {
        // It is data send in token
        user: {
          _id: user._id,
        },
      };
      const token = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
        expiresIn: CONSTANTS.TOKEN_EXPIRY,
      });
      const refreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

      let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
      let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

      let verifyLink = `${CONSTANTS.APP_URL}/api/auth/verify?code=${code}`;
      console.log(verifyLink);
      // let template = accountCreationTemplate('Verify Email', name, verifyLink);
      // await sendMail(email, "Verify Email", template);

      // return the information including token as JSON
      return res.status(200).json({
        message: 'User signup successfully',
        result: {
          token,
          refreshToken,
          tokenExpiry,
          refreshTokenExpiry,
        },
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error", result: false });
  }
};

function addDays(date, days) {
  days = parseInt(days[0]);
  var result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.getTime();
}

const signin = async (req, res) => {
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
        // if user is found and password is right create a token
        //get webtoken
        const payload = {
          // It is data send in token
          user: {
            _id: user._id,
          },
        };
        const token = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
          expiresIn: CONSTANTS.TOKEN_EXPIRY,
        });
        const refreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

        let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
        let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

        // return the information including token as JSON
        return res.status(200).json({
          message: 'User login successfully',
          result: {
            token,
            refreshToken,
            tokenExpiry,
            refreshTokenExpiry,
          },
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
      return res.redirect(`${process.env.APP_URL}/500`);
    }

    if (user.emailVerified) {
      return res.redirect(`${process.env.APP_URL}`);
    }

    if (!user.emailVerified) {
      user.code = null
      user.emailVerified = true
      user = await user.save()
    }

    return res.redirect(`${CONSTANTS.APP_URL}/verified`);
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

    if (user.emailVerified) {
      return res.status(404).json({ message: 'User already verified', result: false })
    }

    let code = uuidv4();
    let updateUser = { code }
    user = await userModel.findByIdAndUpdate(userId, { $set: updateUser });

    let verifyLink = `${CONSTANTS.APP_URL}/api/auth/verify?code=${code}`
    console.log(verifyLink);
    // let template = accountCreationTemplate('Verify Email', user.name, verifyLink);
    // await sendMail(user.email, "Verify Email", template);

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
      // It is data send in token
      user: {
        _id: user._id,
      },
    };
    const token = jwt.sign(payload, CONSTANTS.TOKEN_SECRET, {
      expiresIn: CONSTANTS.TOKEN_EXPIRY,
    });
    const newRefreshToken = jwt.sign(payload, CONSTANTS.REFRESH_TOKEN_SECRET, { expiresIn: CONSTANTS.REFRESH_TOKEN_EXPIRY })

    let tokenExpiry = addDays(new Date(), CONSTANTS.TOKEN_EXPIRY);
    let refreshTokenExpiry = addDays(new Date(), CONSTANTS.REFRESH_TOKEN_EXPIRY);

    return res.status(200).json({
      message: 'Token Refreshed',
      result: {
        token,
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

const updateAuthPassword = async (req, res, next) => {
  const { newPassword, confirmNewPassword } = req.body;
  try {
    if (req.user) {

      if (newPassword !== confirmNewPassword) {
        return res.status(422).json({ message: 'New Passwords do not match', result: false });
      }

      user.password = newPassword;
      user = await user.save();

      return res.status(200).json({ result: true, message: "Password updated" });
    } else {
      return res.status(401).json({ message: 'Unauthorized User' });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Server Error!', result: false });
  }
};

module.exports = {
  signin,
  signup,
  checkToken,
  updateAuthPassword,
  checkRefreshToken,
  verifyEmail,
  resendEmail
};
