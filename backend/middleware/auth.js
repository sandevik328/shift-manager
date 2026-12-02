const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const INVALID_TOKEN_RESPONSE = { message: 'Invalid or expired token.' };

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    return res.status(401).json(INVALID_TOKEN_RESPONSE);
  }

  try {
    const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [payload.userId]);
    if (users.length === 0) {
      return res.status(401).json(INVALID_TOKEN_RESPONSE);
    }

    req.user = { id: users[0].id };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth };
