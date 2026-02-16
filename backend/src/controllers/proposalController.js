const db = require('../config/database');
const { proposalSchema } = require('../utils/validation');
const { logAudit } = require('../utils/audit');

async function createProposal(req, res) {
  try {
    const { error, value } = proposalSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: error.details });
    }

    // Add branch_id from user
    value.branch_id = req.user.branch_id;

    const result = await db.query(
      INSERT INTO proposals (user_id, event_data)
       VALUES ($1, $2)
       RETURNING id,
      [req.user.id, JSON.stringify(value)]
    );

    await logAudit(req.user.id, 'proposal.submit', 'proposal', result.rows[0].id, { name: value.name }, req.ip);

    res.status(201).json({
      message: 'Voorstel ingediend',
      proposal_id: result.rows[0].id
    });
  } catch (error) {
    console.error('Create proposal error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function getProposals(req, res) {
  try {
    const { status = 'pending' } = req.query;

    const result = await db.query(
      SELECT p.*, u.nickname as proposer_nickname
       FROM proposals p
       JOIN users u ON p.user_id = u.id
       WHERE p.status = $1
       ORDER BY p.created_at DESC,
      [status]
    );

    res.json({ data: result.rows });
  } catch (error) {
    console.error('Get proposals error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function approveProposal(req, res) {
  try {
    const { id } = req.params;

    // Get proposal
    const proposal = await db.query(
      'SELECT event_data, user_id FROM proposals WHERE id = $1 AND status = ''pending''',
      [id]
    );

    if (proposal.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Voorstel niet gevonden' });
    }

    const eventData = proposal.rows[0].event_data;

    // Create event
    const event = await db.query(
      INSERT INTO events (name, date, start_time, municipality, postal_code, street, house_number,
                          branch_id, created_by, min_attendees, registration_link, website_link,
                          social_media_link, is_self_organized)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, false)
       RETURNING id,
      [eventData.name, eventData.date, eventData.start_time, eventData.municipality,
       eventData.postal_code, eventData.street, eventData.house_number, eventData.branch_id,
       req.user.id, eventData.min_attendees, eventData.registration_link,
       eventData.website_link, eventData.social_media_link]
    );

    // Update proposal
    await db.query(
      UPDATE proposals SET status = 'approved', reviewed_by = $1, reviewed_at = NOW()
       WHERE id = $2,
      [req.user.id, id]
    );

    await logAudit(req.user.id, 'proposal.approve', 'proposal', id, { event_id: event.rows[0].id }, req.ip);

    // TODO: Send approval email to proposer

    res.json({
      message: 'Voorstel goedgekeurd',
      event_id: event.rows[0].id
    });
  } catch (error) {
    console.error('Approve proposal error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function rejectProposal(req, res) {
  try {
    const { id } = req.params;
    const { review_notes } = req.body;

    const result = await db.query(
      UPDATE proposals SET status = 'rejected', reviewed_by = $1, reviewed_at = NOW(), review_notes = $2
       WHERE id = $3 AND status = 'pending'
       RETURNING id,
      [req.user.id, review_notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Voorstel niet gevonden' });
    }

    await logAudit(req.user.id, 'proposal.reject', 'proposal', id, {}, req.ip);

    // TODO: Send rejection email to proposer

    res.json({ message: 'Voorstel afgewezen' });
  } catch (error) {
    console.error('Reject proposal error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

module.exports = {
  createProposal,
  getProposals,
  approveProposal,
  rejectProposal
};
