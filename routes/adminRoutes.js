const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getAllStudents,
  getAllCompanies,
  approveCompany,
  createNotice,
  getNotices
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/notices', getNotices); // Public view of notices

router.use(protect);
router.use(authorize('admin'));

router.get('/analytics', getDashboardAnalytics);
router.get('/students', getAllStudents);
router.get('/companies', getAllCompanies);
router.put('/companies/:id/approve', approveCompany);
router.post('/notices', createNotice);

module.exports = router;
