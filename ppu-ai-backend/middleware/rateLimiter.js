const rateLimit = require('express-rate-limit');

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many AI API requests from this IP, please try again after a minute'
});

module.exports = { generalLimiter, aiLimiter };
