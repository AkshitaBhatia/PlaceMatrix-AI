const express = require('express');
const router = express.Router();
const {
  getCompanyProfile,
  updateCompanyProfile,
  getCompanyDrives,
  getDriveApplicants,
  updateApplicantStatus
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', authorize('company'), getCompanyProfile);
router.put('/profile', authorize('company'), updateCompanyProfile);
router.get('/drives', authorize('company'), getCompanyDrives);
router.get('/drives/:driveId/applicants', authorize('company', 'admin'), getDriveApplicants);
router.put('/applications/:appId/status', authorize('company', 'admin'), updateApplicantStatus);

module.exports = router;
