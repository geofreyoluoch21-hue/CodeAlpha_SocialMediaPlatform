// Database connection
// Author: YourboyGeoff
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // encrypted, but skips certificate checking
});

pool.on('error', (err) => console.error('Database error:', err.message));

module.exports = pool;