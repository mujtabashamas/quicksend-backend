var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var workspaceSchema = new Schema({
  name: {
    type: String,
    default: 'default'
  },
  isPaymentAdded: {
    type: Boolean,
    default: false
  },
  isSubscribed: {
    type: Boolean,
    default: false
  },
  directorId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  userIds: {
    type: [Schema.Types.ObjectId],
    ref: 'User'
  },
}, {
  timestamps: true
});

const Workspace = mongoose.model('Workspace', workspaceSchema);

module.exports = Workspace;
