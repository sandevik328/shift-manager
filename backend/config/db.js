// Connection to MySQL.
// A "pool" keeps several open connections and reuses them, which is faster
// than opening a new connection for every request.

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // return DATE/TIME columns as plain strings like "2026-11-29"
});

module.exports = pool;
