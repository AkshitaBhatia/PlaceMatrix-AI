const mongoose = require('mongoose');

const CompanyProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  industry: {
    type: String,
    default: 'Software & Technology'
  },
  website: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: 'Remote / Multi-Location'
  },
  description: {
    type: String,
    default: ''
  },
  hrName: {
    type: String,
    default: ''
  },
  hrEmail: {
    type: String,
    default: ''
  },
  hrPhone: {
    type: String,
    default: ''
  },
  isApproved: {
    type: Boolean,
    default: true // Auto-approved for demo simplicity, admin can toggle
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CompanyProfile', CompanyProfileSchema);
