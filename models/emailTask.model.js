var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var emailTaskSchema = new Schema({
  status: {
    type: String,
    default: 'active'
  },
  clientName: {
    type: String,
    default: ''
  },
  customerEmail: {
    type: String,
    default: ''
  },
  strategyName: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  },
  senderEmail: {
    type: String,
    default: ''
  },
  shipInDays: {
    type: Number
  },
  toShipDate: {
    type: Date
  },
  emailId: {
    type: Schema.Types.ObjectId,
    ref: 'Email'
  },
  senderEmailId: {
    type: Schema.Types.ObjectId,
    ref: 'SenderEmail'
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category'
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

const EmailTask = mongoose.model('EmailTask', emailTaskSchema);

module.exports = EmailTask;
