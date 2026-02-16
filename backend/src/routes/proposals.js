const express = require('express');
const router = express.Router();
const { createProposal, getProposals, approveProposal, rejectProposal } = require('../controllers/proposalController');
const { authenticate, authorize } = require('../middleware/auth');
const { proposalLimiter } = require('../middleware/rateLimiter');

router.post('/', authenticate, proposalLimiter, createProposal);
router.get('/', authenticate, authorize('organizer', 'admin'), getProposals);
router.put('/:id/approve', authenticate, authorize('organizer', 'admin'), approveProposal);
router.put('/:id/reject', authenticate, authorize('organizer', 'admin'), rejectProposal);

module.exports = router;
