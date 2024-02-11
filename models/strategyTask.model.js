var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var strategyTaskSchema = new Schema({
  status: {
    type: String,
    default: 'pending'
  },
  clients: {
    type: Array,
    default: []
  },
  type: {
    type: String,
    default: 'single'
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

const StrategyTask = mongoose.model('StrategyTask', strategyTaskSchema);

module.exports = StrategyTask;
