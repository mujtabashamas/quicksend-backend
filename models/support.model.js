var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var support = new Schema({
  email: {
    type: String,
    default: ''
  },
  body: {
    type: Boolean,
    default: false
  },
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: 'Workspace'
  },
}, {
  timestamps: true
});

const Support = mongoose.model('Support', support);

module.exports = Support;
