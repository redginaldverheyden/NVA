const db = require('../config/database');

async function logAudit(userId, action, entityType, entityId, metadata, ipAddress) {
  try {
    await db.query(
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6),
      [userId, action, entityType, entityId, JSON.stringify(metadata), ipAddress]
    );
  } catch (error) {
    console.error('Audit log error:', error);
  }
}

module.exports = { logAudit };
