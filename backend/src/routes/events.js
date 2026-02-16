const express = require('express');
const router = express.Router();
const { getEvents, getEventById, createEvent, deleteEvent } = require('../controllers/eventController');
const { createRSVP, deleteRSVP } = require('../controllers/rsvpController');
const { authenticate, authorize } = require('../middleware/auth');
const { rsvpLimiter } = require('../middleware/rateLimiter');

router.get('/', authenticate, getEvents);
router.get('/:id', authenticate, getEventById);
router.post('/', authenticate, authorize('organizer', 'admin'), createEvent);
router.delete('/:id', authenticate, authorize('organizer', 'admin'), deleteEvent);

router.post('/:id/rsvp', authenticate, rsvpLimiter, createRSVP);
router.delete('/:id/rsvp', authenticate, deleteRSVP);

module.exports = router;
