const express = require('express');
const router = express.Router();
const { askAi } = require('../controllers/aiController');
const { aiLimiter } = require('../middleware/rateLimiter');
const { validateAskRequest } = require('../middleware/validate');

router.post('/ask', aiLimiter, validateAskRequest, askAi);

module.exports = router;
