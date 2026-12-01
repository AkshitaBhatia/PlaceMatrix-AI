const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const JobDrive = require('../models/JobDrive');

// @desc    Get current student's profile
// @route   GET /api/student/profile
// @access  Private (Student)
exports.getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user.id }).populate('user', 'name email');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }
    res.status(200).json({ success: true, profile });
  } catch (err) {
    next(err);
  }
};

// @desc    Update student profile & skill inventory
// @route   PUT /api/student/profile
// @access  Private (Student)
exports.updateProfile = async (req, res, next) => {
  try {
    const { rollNo, branch, cgpa, graduationYear, phone, skills, resumeText, githubUrl, linkedinUrl, targetRoles, projects } = req.body;

    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ user: req.user.id });
    }

    if (rollNo !== undefined) profile.rollNo = rollNo;
    if (branch !== undefined) profile.branch = branch;
    if (cgpa !== undefined) profile.cgpa = Number(cgpa);
    if (graduationYear !== undefined) profile.graduationYear = Number(graduationYear);
    if (phone !== undefined) profile.phone = phone;
    if (skills !== undefined) {
      profile.skills = Array.isArray(skills) 
        ? skills 
        : skills.split(',').map(s => s.trim()).filter(Boolean);
    }
    if (resumeText !== undefined) profile.resumeText = resumeText;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
    if (targetRoles !== undefined) {
      profile.targetRoles = Array.isArray(targetRoles)
        ? targetRoles
        : targetRoles.split(',').map(r => r.trim()).filter(Boolean);
    }
    if (projects !== undefined) profile.projects = projects;

    profile.updatedAt = Date.now();
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all applications submitted by student
// @route   GET /api/student/applications
// @access  Private (Student)
exports.getStudentApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('jobDrive')
      .sort('-appliedAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (err) {
    next(err);
  }
};
