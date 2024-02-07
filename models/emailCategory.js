var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var emailCategorySchema = new Schema({
  name: {
    type: String,
    default: ''
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  }
}, {
  timestamps: true
});

const EmailCategory = mongoose.model('EmailCategory', emailCategorySchema);

module.exports = EmailCategory;
