// Entry point: loads settings, checks the database, starts the server.

const path = require('path');

// Load backend/.env. The path is built from this file's folder, so the server
// also finds its settings when it is started from another folder.
// quiet: true hides dotenv's own "injected env" message.
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const REQUIRED_SETTINGS = [
  'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET', 'CLIENT_URL',
];
const missingSettings = REQUIRED_SETTINGS.filter((name) => !process.env[name]);
if (missingSettings.length > 0) {
  console.error('Missing settings in backend/.env: ' + missingSettings.join(', '));
  process.exit(1);
}

// JWT_SECRET signs the login tokens. With a short or example value anybody
// could create a valid token, so the server refuses to start with it.
const EXAMPLE_SECRET = 'change_this_to_a_long_random_string';
if (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === EXAMPLE_SECRET) {
  console.error('JWT_SECRET in backend/.env is too weak: use a random string of at least 32 characters (see README).');
  process.exit(1);
}

const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await pool.query('SELECT 1'); // quick check that MySQL answers
    console.log('Connected to MySQL.');
  } catch (error) {
    console.error('Cannot connect to MySQL: ' + error.message);
    process.exit(1);
  }

  // Express 5 calls this function with an error if the server cannot start,
  // for example when the port is already used by another program.
  app.listen(PORT, (error) => {
    if (error) {
      console.error(`Cannot start the server on port ${PORT}: ${error.message}`);
      process.exit(1);
    }
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
