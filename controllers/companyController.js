const CompanyProfile = require('../models/CompanyProfile');
const JobDrive = require('../models/JobDrive');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');

// @desc    Get company profile
// @route   GET /api/company/profile
// @access  Private (Company)
exports.getCompanyProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user.id });
    res.status(200).json({ success: true, profile });
  } catch (err) {
    next(err);
  }
};

// @desc    Update company profile
// @route   PUT /api/company/profile
// @access  Private (Company)
exports.updateCompanyProfile = async (req, res, next) => {
  try {
    const { companyName, industry, website, location, description, hrName, hrEmail, hrPhone } = req.body;

    let profile = await CompanyProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new CompanyProfile({ user: req.user.id, companyName: companyName || req.user.name });
    }

    if (companyName) profile.companyName = companyName;
    if (industry) profile.industry = industry;
    if (website) profile.website = website;
    if (location) profile.location = location;
    if (description) profile.description = description;
    if (hrName) profile.hrName = hrName;
    if (hrEmail) profile.hrEmail = hrEmail;
    if (hrPhone) profile.hrPhone = hrPhone;

    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Company profile updated successfully!',
      profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all drives posted by current company
// @route   GET /api/company/drives
// @access  Private (Company)
exports.getCompanyDrives = async (req, res, next) => {
  try {
    const drives = await JobDrive.find({ company: req.user.id }).sort('-createdAt');
    res.status(200).json({ success: true, count: drives.length, drives });
  } catch (err) {
    next(err);
  }
};

// @desc    Get applicants for a specific placement drive with AI Match Scores
// @route   GET /api/company/drives/:driveId/applicants
// @access  Private (Company)
exports.getDriveApplicants = async (req, res, next) => {
  try {
    const drive = await JobDrive.findById(req.params.driveId);
    if (!drive) {
      return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }

    if (drive.company.toString() !== req.user.id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view applicants for this drive.' });
    }

    const applications = await Application.find({ jobDrive: drive._id })
      .populate({
        path: 'student',
        select: 'name email'
      })
      .sort('-aiMatchScore');

    // Attach student profile info (CGPA, Branch, Skills, Resume) to each application
    const populatedApplicants = await Promise.all(
      applications.map(async (app) => {
        const studentProfile = await StudentProfile.findOne({ user: app.student._id });
        return {
          applicationId: app._id,
          studentId: app.student._id,
          studentName: app.student.name,
          studentEmail: app.student.email,
          rollNo: studentProfile ? studentProfile.rollNo : 'N/A',
          branch: studentProfile ? studentProfile.branch : 'N/A',
          cgpa: studentProfile ? studentProfile.cgpa : 0,
          skills: studentProfile ? studentProfile.skills : [],
          resumeText: studentProfile ? studentProfile.resumeText : '',
          status: app.status,
          aiMatchScore: app.aiMatchScore,
          appliedAt: app.appliedAt,
          notes: app.notes
        };
      })
    );

    res.status(200).json({
      success: true,
      driveTitle: drive.title,
      count: populatedApplicants.length,
      applicants: populatedApplicants
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update applicant status (Shortlist/Interview/Select/Reject)
// @route   PUT /api/company/applications/:appId/status
// @access  Private (Company / Admin)
exports.updateApplicantStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const application = await Application.findById(req.params.appId).populate('student').populate('jobDrive');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (status) application.status = status;
    if (notes !== undefined) application.notes = notes;

    await application.save();

    // If candidate status is updated to 'Selected', mark student profile as placed!
    if (status === 'Selected') {
      await StudentProfile.findOneAndUpdate(
        { user: application.student._id },
        {
          isPlaced: true,
          placedCompany: application.jobDrive.companyName,
          packageOffered: application.jobDrive.packageLpa
        }
      );
    }

    res.status(200).json({
      success: true,
      message: `Applicant status updated to '${status}'!`,
      application
    });
  } catch (err) {
    next(err);
  }
};
