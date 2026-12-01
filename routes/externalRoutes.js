const express = require('express');
const router = express.Router();
const externalController = require('../controllers/externalController');

// POST /api/external/search  { provider: 'google'|'llm', query: '...' }
router.post('/search', externalController.search);

module.exports = router;
