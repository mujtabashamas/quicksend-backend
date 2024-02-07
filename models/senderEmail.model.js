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
  codeExpires: {
    type: Date
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const senderEmail = mongoose.model('senderEmail', senderEmailSchema);

module.exports = senderEmail;
