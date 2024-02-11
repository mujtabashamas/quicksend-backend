var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var domainSchema = new Schema({
  domain: {
    type: String,
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  },
  records: {
    type: String,
    default: ''
  },
  resendResult: {
    type: Object,
  },
  senderEmailIds: {
    type: [Schema.Types.ObjectId],
    ref: 'SenderEmail'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const Domain = mongoose.model('Domain', domainSchema);

module.exports = Domain;
