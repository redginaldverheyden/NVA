const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: { error: 'RATE_LIMIT', message: 'Te veel pogingen, probeer later opnieuw' }
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: { error: 'RATE_LIMIT', message: 'Te veel registratiepogingen' }
});

const rsvpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'RATE_LIMIT', message: 'Te veel RSVP pogingen' }
});

const proposalLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { error: 'RATE_LIMIT', message: 'Te veel voorstellen ingediend' }
});

module.exports = {
  authLimiter,
  registerLimiter,
  rsvpLimiter,
  proposalLimiter
};
