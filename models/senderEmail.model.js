var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var senderEmailSchema = new Schema({
  address: {
    type: String,
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  },
  code: {
    type: String,
    default: ''
  },
  domain: {
    type: String,
    default: ''
  },
  codeExpires: {
    type: Date
  },
  category: {
    type: String,
    default: ''
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category'
  },
  senderDomainId: {
    type: Schema.Types.ObjectId,
    ref: 'SenderDomain'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const SenderEmail = mongoose.model('SenderEmail', senderEmailSchema);

module.exports = SenderEmail;
