const mongoose = require('mongoose');

const StudentProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  rollNo: {
    type: String,
    trim: true,
    default: ''
  },
  branch: {
    type: String,
    enum: [
      'Computer Science & Engineering',
      'Information Technology',
      'Artificial Intelligence & Data Science',
      'Electronics & Communication',
      'Electrical Engineering',
      'Mechanical Engineering',
      'Civil Engineering'
    ],
    default: 'Computer Science & Engineering'
  },
  cgpa: {
    type: Number,
    min: 0,
    max: 10,
    default: 0.0
  },
  graduationYear: {
    type: Number,
    default: 2026
  },
  phone: {
    type: String,
    default: ''
  },
  skills: [{
    type: String,
    trim: true
  }],
  resumeText: {
    type: String,
    default: ''
  },
  resumeUrl: {
    type: String,
    default: ''
  },
  githubUrl: {
    type: String,
    default: ''
  },
  linkedinUrl: {
    type: String,
    default: ''
  },
  targetRoles: [{
    type: String,
    trim: true
  }],
  projects: [{
    title: String,
    description: String,
    techStack: String,
    link: String
  }],
  isPlaced: {
    type: Boolean,
    default: false
  },
  placedCompany: {
    type: String,
    default: ''
  },
  packageOffered: {
    type: Number, // LPA
    default: 0
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('StudentProfile', StudentProfileSchema);
