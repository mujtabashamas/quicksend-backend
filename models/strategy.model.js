var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var strategySchema = new Schema({
  name: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: 'inactive'
  },
  taskStatus: {
    type: String,
    default: 'pending'
  },
  clients: {
    type: [Object],
    default: []
  },
  emailIds: {
    type: [Schema.Types.ObjectId],
    ref: 'Email'
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'ategory'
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

const Strategy = mongoose.model('Strategy', strategySchema);

module.exports = Strategy;
