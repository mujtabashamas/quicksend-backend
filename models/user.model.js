var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var bcrypt = require('bcrypt-nodejs');

var userSchema = new Schema({
  firstName: {
    type: String,
    default: ''
  },
  lastName: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    default: 'merchant'
  },
  code: {
    type: String
  },
  codeExpire: {
    type: Date
  },
  forgetCode: {
    type: String
  },
  forgetCodeExpire: {
    type: Date
  },
  gender: {
    type: String,
    enum: ['man', 'woman', 'other']
  },
  dateOfBirth: {
    type: Date
  },
  defaultWorkspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  },
  workspaceIds: {
    type: [Schema.Types.ObjectId],
    ref: 'Workspace'
  },
}, {
  timestamps: true
});

userSchema.pre('save', function (next) {
  var user = this;
  if (this.isModified('password') || this.isNew) {
    bcrypt.genSalt(10, function (err, salt) {
      if (err) {
        return next(err);
      }
      bcrypt.hash(user.password, salt, null, function (err, hash) {
        if (err) {
          return next(err);
        }
        user.password = hash;
        next();
      });
    });
  } else {
    return next();
  }
});

userSchema.methods.comparePassword = function (passw, cb) {
  bcrypt.compare(passw, this.password, function (err, isMatch) {
    if (err) {
      return cb(err);
    }
    cb(null, isMatch);
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
