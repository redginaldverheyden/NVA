const db = require('../config/database');
const { rsvpSchema } = require('../utils/validation');
const { logAudit } = require('../utils/audit');

async function createRSVP(req, res) {
  try {
    const { id: event_id } = req.params;
    const { error, value } = rsvpSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: error.details });
    }

    // Check if event exists
    const eventCheck = await db.query(
      'SELECT name FROM events WHERE id = $1 AND status = ''active''',
      [event_id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Evenement niet gevonden' });
    }

    // Check for duplicate RSVP
    const duplicate = await db.query(
      'SELECT id FROM rsvps WHERE user_id = $1 AND event_id = $2',
      [req.user.id, event_id]
    );

    if (duplicate.rows.length > 0) {
      return res.status(409).json({ error: 'DUPLICATE_RSVP', message: 'Je hebt al gereageerd op dit evenement' });
    }

    // Create RSVP
    const result = await db.query(
      INSERT INTO rsvps (user_id, event_id, additional_guests)
       VALUES ($1, $2, $3)
       RETURNING id,
      [req.user.id, event_id, value.additional_guests]
    );

    await logAudit(req.user.id, 'rsvp.create', 'rsvp', result.rows[0].id, { event_id }, req.ip);

    // TODO: Send confirmation email

    res.status(201).json({
      message: 'RSVP succesvol geregistreerd',
      rsvp: {
        id: result.rows[0].id,
        total_attendees: 1 + value.additional_guests,
        event_name: eventCheck.rows[0].name
      }
    });
  } catch (error) {
    console.error('Create RSVP error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function deleteRSVP(req, res) {
  try {
    const { id: event_id } = req.params;

    const result = await db.query(
      'DELETE FROM rsvps WHERE user_id = $1 AND event_id = $2 RETURNING id',
      [req.user.id, event_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'RSVP niet gevonden' });
    }

    await logAudit(req.user.id, 'rsvp.delete', 'rsvp', result.rows[0].id, { event_id }, req.ip);

    res.json({ message: 'RSVP geannuleerd' });
  } catch (error) {
    console.error('Delete RSVP error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

module.exports = {
  createRSVP,
  deleteRSVP
};
