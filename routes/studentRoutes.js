const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getStudentApplications } = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/applications', getStudentApplications);

module.exports = router;
