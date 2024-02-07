var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var emailStrategySchema = new Schema({
  name: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'EmailCategory'
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const EmailStrategy = mongoose.model('EmailStrategy', emailStrategySchema);

module.exports = EmailStrategy;
