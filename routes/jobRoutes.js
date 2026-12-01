const express = require('express');
const router = express.Router();
const {
  getAllJobs,
  getJobById,
  createJobDrive,
  applyToJob
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Optional auth middleware helper to attach user if token present
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getAllJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', protect, authorize('company', 'admin'), createJobDrive);
router.post('/:id/apply', protect, authorize('student'), applyToJob);

module.exports = router;
