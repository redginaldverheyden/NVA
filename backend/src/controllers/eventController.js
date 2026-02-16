const db = require('../config/database');
const { eventSchema } = require('../utils/validation');
const { logAudit } = require('../utils/audit');

async function getEvents(req, res) {
  try {
    const { branch, from, to, page = 1, per_page = 20 } = req.query;
    const offset = (page - 1) * per_page;

    let query = 
      SELECT e.*, 
             b.name as branch_name,
             COUNT(r.id) as rsvp_count,
             EXISTS(SELECT 1 FROM rsvps WHERE event_id = e.id AND user_id = $1) as user_has_rsvp
      FROM events e
      LEFT JOIN branches b ON e.branch_id = b.id
      LEFT JOIN rsvps r ON e.id = r.event_id
      WHERE e.status = 'active'
    ;
    
    const params = [req.user.id];
    let paramIndex = 2;

    if (branch) {
      query +=  AND b.name = $;
      params.push(branch);
      paramIndex++;
    }

    if (from) {
      query +=  AND e.date >= $;
      params.push(from);
      paramIndex++;
    }

    if (to) {
      query +=  AND e.date <= $;
      params.push(to);
      paramIndex++;
    }

    query +=  GROUP BY e.id, b.name ORDER BY e.date ASC, e.start_time ASC LIMIT $ OFFSET $;
    params.push(per_page, offset);

    const result = await db.query(query, params);

    res.json({
      data: result.rows,
      pagination: {
        page: parseInt(page),
        per_page: parseInt(per_page),
        total: result.rowCount
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function getEventById(req, res) {
  try {
    const { id } = req.params;

    const result = await db.query(
      SELECT e.*, 
              b.name as branch_name,
              COUNT(r.id) as rsvp_count,
              EXISTS(SELECT 1 FROM rsvps WHERE event_id = e.id AND user_id = $1) as user_has_rsvp
       FROM events e
       LEFT JOIN branches b ON e.branch_id = b.id
       LEFT JOIN rsvps r ON e.id = r.event_id
       WHERE e.id = $2
       GROUP BY e.id, b.name,
      [req.user.id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Evenement niet gevonden' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function createEvent(req, res) {
  try {
    const { error, value } = eventSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: error.details });
    }

    const result = await db.query(
      INSERT INTO events (name, date, start_time, municipality, postal_code, street, house_number,
                          branch_id, created_by, min_attendees, registration_link, website_link,
                          social_media_link, is_self_organized)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *,
      [value.name, value.date, value.start_time, value.municipality, value.postal_code,
       value.street, value.house_number, value.branch_id, req.user.id, value.min_attendees,
       value.registration_link, value.website_link, value.social_media_link, value.is_self_organized]
    );

    await logAudit(req.user.id, 'event.create', 'event', result.rows[0].id, { name: value.name }, req.ip);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function deleteEvent(req, res) {
  try {
    const { id } = req.params;

    // Check if user is the creator or admin
    const check = await db.query(
      'SELECT created_by FROM events WHERE id = $1',
      [id]
    );

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Evenement niet gevonden' });
    }

    if (check.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'Onvoldoende rechten' });
    }

    await db.query('DELETE FROM events WHERE id = $1', [id]);
    await logAudit(req.user.id, 'event.delete', 'event', id, {}, req.ip);

    res.json({ message: 'Evenement verwijderd' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  deleteEvent
};
