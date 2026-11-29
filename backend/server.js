// Entry point: loads settings, checks the database, starts the server.

require('dotenv').config(); // must run before any file that reads process.env

const REQUIRED_SETTINGS = [
  'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET', 'CLIENT_URL',
];
const missingSettings = REQUIRED_SETTINGS.filter((name) => !process.env[name]);
if (missingSettings.length > 0) {
  console.error('Missing settings in backend/.env: ' + missingSettings.join(', '));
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

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
