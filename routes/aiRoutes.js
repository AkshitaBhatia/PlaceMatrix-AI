const express = require('express');
const router = express.Router();
const { getJobRecommendations, analyzeSkillGap, evaluateResume } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

router.get('/recommendations', protect, authorize('student'), getJobRecommendations);
router.post('/skill-gap', optionalAuth, analyzeSkillGap);
router.post('/evaluate-resume', optionalAuth, evaluateResume);

module.exports = router;
