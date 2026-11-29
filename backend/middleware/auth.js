// Protects routes: only a user with a valid login token may continue.
// The frontend sends the token in the header:  Authorization: Bearer <token>

const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const INVALID_TOKEN_RESPONSE = { message: 'Invalid or expired token.' };

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  // Step 1: is the token genuine (signed by us) and not expired?
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    return res.status(401).json(INVALID_TOKEN_RESPONSE);
  }

  // Step 2: does this user still exist? A token of a deleted account must stop working.
  try {
    const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [payload.userId]);
    if (users.length === 0) {
      return res.status(401).json(INVALID_TOKEN_RESPONSE);
    }

    // Remember who is making the request. Later code uses req.user.id
    // so a user can only ever touch their own data.
    req.user = { id: users[0].id };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth };
