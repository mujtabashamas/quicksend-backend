var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var categorySchema = new Schema({
  name: {
    type: String,
    default: ''
  },
  senderEmail: {
    type: String,
    default: ''
  },
  senderEmailId: {
    type: Schema.Types.ObjectId,
    ref: 'SenderEmail'
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
