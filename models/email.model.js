var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var emailSchema = new Schema({
  subject: {
    type: String,
    default: ''
  },
  body: {
    type: String,
    default: ''
  },
  attachments: {
    type: [Object],
    default: []
  },
  shipInDays: {
    type: Number
  },
  strategyId: {
    type: Schema.Types.ObjectId,
    ref: 'Strategy'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const Email = mongoose.model('Email', emailSchema);

module.exports = Email;
