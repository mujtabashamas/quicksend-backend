var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var emailStrategySchema = new Schema({
  subject: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  logo: {
    type: String,
    default: ''
  },
  shipInDays: {
    type: Number,
    default: 0
  },
  categories: {
    type: [String],
    default: []
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

const EmailStrategy = mongoose.model('EmailStrategy', emailStrategySchema);

module.exports = EmailStrategy;
