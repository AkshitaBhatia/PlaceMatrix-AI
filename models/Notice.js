const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Placement Drive', 'Pre-Placement Talk', 'Interview Schedule', 'General'],
    default: 'General'
  },
  author: {
    type: String,
    default: 'Training & Placement Cell (TPC)'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Notice', NoticeSchema);
