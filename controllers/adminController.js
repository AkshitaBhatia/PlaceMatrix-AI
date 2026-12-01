const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const JobDrive = require('../models/JobDrive');
const Application = require('../models/Application');
const Notice = require('../models/Notice');

// @desc    Get Admin Placement Analytics & Dashboard Metrics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const totalStudents = await StudentProfile.countDocuments();
    const placedStudents = await StudentProfile.countDocuments({ isPlaced: true });
    const totalCompanies = await CompanyProfile.countDocuments();
    const totalDrives = await JobDrive.countDocuments();
    const totalApplications = await Application.countDocuments();

    const placementRate = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;

    // Highest and Average Package calculations
    const placedProfiles = await StudentProfile.find({ isPlaced: true, packageOffered: { $gt: 0 } });
    let highestPackage = 0;
    let sumPackage = 0;

    placedProfiles.forEach(p => {
      if (p.packageOffered > highestPackage) highestPackage = p.packageOffered;
      sumPackage += p.packageOffered;
    });

    const averagePackage = placedProfiles.length > 0 
      ? (sumPackage / placedProfiles.length).toFixed(2)
      : 0;

    // Branch-wise placements
    const branches = [
      'Computer Science & Engineering',
      'Information Technology',
      'Artificial Intelligence & Data Science',
      'Electronics & Communication',
      'Electrical Engineering',
      'Mechanical Engineering',
      'Civil Engineering'
    ];

    const branchStats = await Promise.all(
      branches.map(async (branch) => {
        const total = await StudentProfile.countDocuments({ branch });
        const placed = await StudentProfile.countDocuments({ branch, isPlaced: true });
        return {
          branch,
          total,
          placed,
          rate: total > 0 ? Math.round((placed / total) * 100) : 0
        };
      })
    );

    // Skill demand frequency from active job drives
    const drives = await JobDrive.find();
    const skillMap = {};
    drives.forEach(drive => {
      (drive.requiredSkills || []).forEach(skill => {
        const s = skill.trim();
        skillMap[s] = (skillMap[s] || 0) + 1;
      });
    });

    const topSkills = Object.keys(skillMap)
      .map(skill => ({ skill, count: skillMap[skill] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Application Status Counts
    const statusCounts = {
      Applied: await Application.countDocuments({ status: 'Applied' }),
      Shortlisted: await Application.countDocuments({ status: 'Shortlisted' }),
      InterviewScheduled: await Application.countDocuments({ status: 'Interview Scheduled' }),
      Selected: await Application.countDocuments({ status: 'Selected' }),
      Rejected: await Application.countDocuments({ status: 'Rejected' })
    };

    res.status(200).json({
      success: true,
      analytics: {
        totalStudents,
        placedStudents,
        unplacedStudents: totalStudents - placedStudents,
        totalCompanies,
        totalDrives,
        totalApplications,
        placementRate,
        highestPackage,
        averagePackage,
        branchStats,
        topSkills,
        statusCounts
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all registered students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getAllStudents = async (req, res, next) => {
  try {
    const students = await StudentProfile.find().populate('user', 'name email role status createdAt');
    res.status(200).json({ success: true, count: students.length, students });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all companies
// @route   GET /api/admin/companies
// @access  Private (Admin)
exports.getAllCompanies = async (req, res, next) => {
  try {
    const companies = await CompanyProfile.find().populate('user', 'name email status createdAt');
    res.status(200).json({ success: true, count: companies.length, companies });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve/Reject company profile
// @route   PUT /api/admin/companies/:id/approve
// @access  Private (Admin)
exports.approveCompany = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const company = await CompanyProfile.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true }
    );
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found.' });
    }
    res.status(200).json({ success: true, message: 'Company approval status updated.', company });
  } catch (err) {
    next(err);
  }
};

// @desc    Create Campus Placement Notice
// @route   POST /api/admin/notices
// @access  Private (Admin)
exports.createNotice = async (req, res, next) => {
  try {
    const { title, content, category } = req.body;
    const notice = await Notice.create({
      title,
      content,
      category: category || 'General',
      author: req.user.name || 'Training & Placement Cell (TPC)'
    });
    res.status(201).json({ success: true, message: 'Notice published successfully!', notice });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all notices
// @route   GET /api/admin/notices
// @access  Public
exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find().sort('-createdAt');
    res.status(200).json({ success: true, count: notices.length, notices });
  } catch (err) {
    next(err);
  }
};
