const mongoose = require('mongoose');

const JobDriveSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  requiredSkills: [{
    type: String,
    trim: true
  }],
  eligibleBranches: [{
    type: String
  }],
  minCgpa: {
    type: Number,
    default: 6.0
  },
  packageLpa: {
    type: Number,
    required: true
  },
  jobType: {
    type: String,
    enum: ['Full-Time', 'Internship', 'Internship + PPO'],
    default: 'Full-Time'
  },
  location: {
    type: String,
    default: 'Bengaluru / Hyderabad / Remote'
  },
  deadline: {
    type: Date,
    required: true
  },
  driveDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Pending Approval', 'Active', 'Completed', 'Cancelled'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('JobDrive', JobDriveSchema);
