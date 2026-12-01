const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  jobDrive: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'JobDrive',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
    default: 'Applied'
  },
  aiMatchScore: {
    type: Number,
    default: 0
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  }
});

// Ensure a student can apply to a job drive only once
ApplicationSchema.index({ jobDrive: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);
