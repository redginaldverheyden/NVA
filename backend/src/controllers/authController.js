const db = require('../config/database');
const { hashPassword, verifyPassword, generateToken, generateRefreshToken, generateRandomToken } = require('../utils/auth');
const { registerSchema, loginSchema } = require('../utils/validation');
const { logAudit } = require('../utils/audit');

async function register(req, res) {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: error.details });
    }

    const { email, password, nickname, branch_id } = value;

    // Check if user exists
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'USER_EXISTS', message: 'Email is al geregistreerd' });
    }

    // Hash password
    const password_hash = await hashPassword(password);
    const verification_token = generateRandomToken();

    // Create user
    const result = await db.query(
      INSERT INTO users (email, password_hash, nickname, branch_id, verification_token)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id,
      [email, password_hash, nickname, branch_id, verification_token]
    );

    await logAudit(result.rows[0].id, 'user.register', 'user', result.rows[0].id, { email }, req.ip);

    // TODO: Send verification email

    res.status(201).json({
      message: 'Registratie succesvol. Controleer je email voor verificatie.',
      user_id: result.rows[0].id
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function login(req, res) {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', details: error.details });
    }

    const { email, password } = value;

    // Get user
    const result = await db.query(
      SELECT id, email, password_hash, nickname, role, branch_id, email_verified
       FROM users WHERE email = $1,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Ongeldige inloggegevens' });
    }

    const user = result.rows[0];

    // Verify password
    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Ongeldige inloggegevens' });
    }

    if (!user.email_verified) {
      return res.status(403).json({ error: 'EMAIL_NOT_VERIFIED', message: 'Verifieer eerst je email' });
    }

    // Generate tokens
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      branch_id: user.branch_id
    };

    const access_token = generateToken(payload);
    const refresh_token = generateRefreshToken(payload);

    await logAudit(user.id, 'user.login', 'user', user.id, {}, req.ip);

    res.json({
      access_token,
      refresh_token,
      expires_in: 3600,
      user: {
        id: user.id,
        nickname: user.nickname,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

async function verifyEmail(req, res) {
  try {
    const { token } = req.body;

    const result = await db.query(
      UPDATE users SET email_verified = true, verification_token = NULL
       WHERE verification_token = $1
       RETURNING id, email,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'INVALID_TOKEN', message: 'Ongeldige verificatie token' });
    }

    res.json({ message: 'Email succesvol geverifieerd' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Er is een fout opgetreden' });
  }
}

module.exports = {
  register,
  login,
  verifyEmail
};
