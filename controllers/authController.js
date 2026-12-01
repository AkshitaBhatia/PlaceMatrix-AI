const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const { JWT_SECRET } = require('../middleware/authMiddleware');

// Helper to generate JWT token
const sendTokenResponse = (user, statusCode, res, profile = null) => {
  const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: '30d'
  });

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    },
    profile
  });
};

// @desc    Register new user (Student or Company)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, companyName, branch, rollNo } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const userRole = role && ['student', 'company'].includes(role) ? role : 'student';

    const user = await User.create({
      name,
      email,
      password,
      role: userRole
    });

    let profile = null;

    if (userRole === 'student') {
      profile = await StudentProfile.create({
        user: user._id,
        rollNo: rollNo || '',
        branch: branch || 'Computer Science & Engineering',
        skills: ['JavaScript', 'HTML', 'CSS', 'Problem Solving']
      });
    } else if (userRole === 'company') {
      profile = await CompanyProfile.create({
        user: user._id,
        companyName: companyName || name,
        hrEmail: email
      });
    }

    sendTokenResponse(user, 201, res, profile);
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
    }

    sendTokenResponse(user, 200, res, profile);
  } catch (err) {
    next(err);
  }
};

// @desc    Get Current Logged in User Profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let profile = null;

    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      profile
    });
  } catch (err) {
    next(err);
  }
};
