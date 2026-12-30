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
app.use(express.static(path.join(__dirname, '..', 'frontend')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads'), {
  setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff')
}));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api', require('./routes/socialRoutes'));

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('select 1 from users limit 1');
    res.json({ status: 'ok', database: 'connected', author: AUTHOR });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 'error', database: 'not connected', author: AUTHOR });
  }
});

// Handles upload errors and badly formed requests
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 400).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Social Media Platform by ${AUTHOR}`);
  console.log(`Server running at http://localhost:${PORT}`);
});