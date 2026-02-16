const db = require('../config/database');

async function runMigrations() {
  try {
    console.log('Running database migrations...');

    // Branches table
    await db.query(
      CREATE TABLE IF NOT EXISTS branches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        municipality VARCHAR(100) NOT NULL,
        timezone VARCHAR(50) DEFAULT 'Europe/Brussels',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    );

    // Users table
    await db.query(
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        nickname VARCHAR(50) NOT NULL,
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'organizer', 'admin')),
        branch_id UUID REFERENCES branches(id),
        email_verified BOOLEAN DEFAULT FALSE,
        verification_token VARCHAR(255),
        reset_token VARCHAR(255),
        reset_token_expires TIMESTAMPTZ,
        email_opt_out BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    );

    // Events table
    await db.query(
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(200) NOT NULL,
        date DATE NOT NULL,
        start_time TIME NOT NULL,
        municipality VARCHAR(100) NOT NULL,
        postal_code VARCHAR(10) NOT NULL,
        street VARCHAR(200) NOT NULL,
        house_number VARCHAR(20) NOT NULL,
        branch_id UUID REFERENCES branches(id) NOT NULL,
        created_by UUID REFERENCES users(id),
        min_attendees INTEGER,
        registration_link VARCHAR(500),
        website_link VARCHAR(500),
        social_media_link VARCHAR(500),
        is_self_organized BOOLEAN DEFAULT TRUE,
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('draft', 'active', 'cancelled', 'completed')),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    );

    // RSVPs table
    await db.query(
      CREATE TABLE IF NOT EXISTS rsvps (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) NOT NULL,
        event_id UUID REFERENCES events(id) NOT NULL,
        additional_guests INTEGER DEFAULT 0 CHECK (additional_guests >= 0 AND additional_guests <= 10),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, event_id)
      );
    );

    // Proposals table
    await db.query(
      CREATE TABLE IF NOT EXISTS proposals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) NOT NULL,
        event_data JSONB NOT NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        reviewed_by UUID REFERENCES users(id),
        review_notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ
      );
    );

    // Audit logs table
    await db.query(
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id),
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50),
        entity_id UUID,
        metadata JSONB,
        ip_address INET,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    );

    // Create indexes
    await db.query('CREATE INDEX IF NOT EXISTS idx_events_branch_date ON events(branch_id, date);');
    await db.query('CREATE INDEX IF NOT EXISTS idx_rsvps_event ON rsvps(event_id);');
    await db.query('CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);');

    console.log('Migrations completed successfully!');
  } catch (error) {
    console.error('Migration error:', error);
    throw error;
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = runMigrations;
