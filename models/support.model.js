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
  }
}, {
  timestamps: true
});

const Support = mongoose.model('Support', support);

module.exports = Support;
