// Registration, login and "who am I" logic.
// All SQL uses "?" placeholders: the values are sent separately from the query,
// so a user cannot inject their own SQL (SQL injection protection).

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { validateRegistration, validateLogin } = require('../utils/validators');

const SALT_ROUNDS = 10; // how much work bcrypt does; higher = slower to crack

function createToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const body = req.body || {};
    const errors = validateRegistration(body);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const name = body.name.trim();
    const email = body.email.trim().toLowerCase();

    const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'This email is already registered.' });
    }

    // We store only the hash, never the real password
    const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );

    res.status(201).json({
      token: createToken(result.insertId),
      user: { id: result.insertId, name, email },
    });
  } catch (error) {
    // Two registrations with the same email at the same moment
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This email is already registered.' });
    }
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const body = req.body || {};
    const errors = validateLogin(body);
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    const email = body.email.trim().toLowerCase();
    const [users] = await pool.execute(
      'SELECT id, name, email, password_hash FROM users WHERE email = ?',
      [email]
    );

    // Same message for "no such email" and "wrong password",
    // so nobody can discover which emails are registered.
    const invalidMessage = { message: 'Invalid email or password.' };
    if (users.length === 0) {
      return res.status(401).json(invalidMessage);
    }

    const user = users[0];
    const passwordIsCorrect = await bcrypt.compare(body.password, user.password_hash);
    if (!passwordIsCorrect) {
      return res.status(401).json(invalidMessage);
    }

    res.json({
      token: createToken(user.id),
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me  (requires a valid token)
async function getCurrentUser(req, res, next) {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, created_at AS createdAt FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ user: users[0] });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, getCurrentUser };
