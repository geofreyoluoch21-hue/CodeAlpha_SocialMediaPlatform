// CodeAlpha Task 2: Social Media Platform
// Author: YourboyGeoff
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;
const AUTHOR = 'YourboyGeoff';

app.use(express.json());
app.use('/api/auth', require('./routes/authRoutes'));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('select 1 from users limit 1');
    res.json({ status: 'ok', database: 'connected', author: AUTHOR });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 'error', database: 'not connected', author: AUTHOR });
  }
});

app.listen(PORT, () => {
  console.log(`Social Media Platform by ${AUTHOR}`);
  console.log(`Server running at http://localhost:${PORT}`);
});