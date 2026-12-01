const JobDrive = require('../models/JobDrive');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const { calculateJobMatchScore } = require('../services/aiEngine');

// @desc    Get all active placement drives with search & filter support
// @route   GET /api/jobs
// @access  Public / Private
exports.getAllJobs = async (req, res, next) => {
  try {
    const { search, branch, minCgpa, maxPackage, status } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    } else {
      query.status = 'Active';
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { requiredSkills: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (branch && branch !== 'All') {
      query.$or = [
        { eligibleBranches: 'All Branches' },
        { eligibleBranches: branch }
      ];
    }

    if (minCgpa) {
      query.minCgpa = { $lte: Number(minCgpa) };
    }

    if (maxPackage) {
      query.packageLpa = { $gte: Number(maxPackage) };
    }

    const drives = await JobDrive.find(query).sort('-createdAt');

    // If request comes from an authenticated student, attach AI match scores
    let resultDrives = drives;
    if (req.user && req.user.role === 'student') {
      const studentProfile = await StudentProfile.findOne({ user: req.user.id });
      if (studentProfile) {
        // Fetch existing applications to mark applied status
        const applications = await Application.find({ student: req.user.id });
        const appliedDriveIds = new Set(applications.map(app => app.jobDrive.toString()));

        resultDrives = drives.map(drive => {
          const driveObj = drive.toObject();
          const matchAnalysis = calculateJobMatchScore(studentProfile, drive);
          driveObj.aiMatchScore = matchAnalysis.overallScore;
          driveObj.aiMatchDetails = matchAnalysis;
          driveObj.hasApplied = appliedDriveIds.has(drive._id.toString());
          return driveObj;
        });

        // Sort by AI Match Score descending for students!
        resultDrives.sort((a, b) => b.aiMatchScore - a.aiMatchScore);
      }
    }

    res.status(200).json({
      success: true,
      count: resultDrives.length,
      drives: resultDrives
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single job drive by ID
// @route   GET /api/jobs/:id
// @access  Public / Private
exports.getJobById = async (req, res, next) => {
  try {
    const drive = await JobDrive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }

    const driveObj = drive.toObject();

    if (req.user && req.user.role === 'student') {
      const studentProfile = await StudentProfile.findOne({ user: req.user.id });
      if (studentProfile) {
        driveObj.aiMatchDetails = calculateJobMatchScore(studentProfile, drive);
        const existingApp = await Application.findOne({ jobDrive: drive._id, student: req.user.id });
        driveObj.hasApplied = !!existingApp;
        driveObj.applicationDetails = existingApp;
      }
    }

    res.status(200).json({ success: true, drive: driveObj });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new placement drive
// @route   POST /api/jobs
// @access  Private (Company / Admin)
exports.createJobDrive = async (req, res, next) => {
  try {
    const { title, description, requiredSkills, eligibleBranches, minCgpa, packageLpa, jobType, location, deadline, driveDate } = req.body;

    let companyName = req.user.name;
    if (req.user.role === 'company') {
      const companyProfile = await CompanyProfile.findOne({ user: req.user.id });
      if (companyProfile && companyProfile.companyName) {
        companyName = companyProfile.companyName;
      }
    }

    const parsedSkills = Array.isArray(requiredSkills)
      ? requiredSkills
      : requiredSkills ? requiredSkills.split(',').map(s => s.trim()).filter(Boolean) : [];

    const parsedBranches = Array.isArray(eligibleBranches)
      ? eligibleBranches
      : eligibleBranches ? eligibleBranches.split(',').map(b => b.trim()).filter(Boolean) : ['All Branches'];

    const drive = await JobDrive.create({
      company: req.user.id,
      companyName,
      title,
      description,
      requiredSkills: parsedSkills,
      eligibleBranches: parsedBranches,
      minCgpa: minCgpa !== undefined ? Number(minCgpa) : 6.0,
      packageLpa: Number(packageLpa),
      jobType: jobType || 'Full-Time',
      location: location || 'Remote / On-Site',
      deadline: deadline || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      driveDate: driveDate || new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'Active'
    });

    res.status(201).json({
      success: true,
      message: 'Placement drive published successfully!',
      drive
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Apply to a placement drive
// @route   POST /api/jobs/:id/apply
// @access  Private (Student)
exports.applyToJob = async (req, res, next) => {
  try {
    const drive = await JobDrive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }

    if (drive.status !== 'Active') {
      return res.status(400).json({ success: false, message: 'This placement drive is no longer active.' });
    }

    const existingApp = await Application.findOne({ jobDrive: drive._id, student: req.user.id });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'You have already applied to this placement drive.' });
    }

    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    if (!studentProfile) {
      return res.status(400).json({ success: false, message: 'Please complete your student profile before applying.' });
    }

    // Check CGPA eligibility
    if (studentProfile.cgpa < drive.minCgpa) {
      return res.status(400).json({
        success: false,
        message: `Your CGPA (${studentProfile.cgpa}) is below the minimum requirement (${drive.minCgpa}) for this drive.`
      });
    }

    // Calculate AI match score on application submission
    const aiAnalysis = calculateJobMatchScore(studentProfile, drive);

    const application = await Application.create({
      jobDrive: drive._id,
      student: req.user.id,
      status: 'Applied',
      aiMatchScore: aiAnalysis.overallScore,
      notes: `Applied on ${new Date().toLocaleDateString()}. AI Match Score: ${aiAnalysis.overallScore}%.`
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application,
      aiMatchAnalysis: aiAnalysis
    });
  } catch (err) {
    next(err);
  }
};
