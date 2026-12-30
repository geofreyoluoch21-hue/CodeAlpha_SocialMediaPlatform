// Author: YourboyGeoff
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const text = (value) => (typeof value === 'string' ? value.trim() : '');

exports.register = async (req, res) => {
  const body = req.body || {};
  const username = text(body.username).toLowerCase();
  const email = text(body.email).toLowerCase();
  const fullName = text(body.full_name);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!/^[a-z0-9_]{3,30}$/.test(username))
    return res.status(400).json({ error: 'Username: 3-30 letters, numbers or _' });
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 255)
    return res.status(400).json({ error: 'Enter a valid email' });
  if (!fullName || fullName.length > 100)
    return res.status(400).json({ error: 'Full name is required (max 100)' });
  if (password.length < 8 || password.length > 72)
    return res.status(400).json({ error: 'Password must be 8-72 characters' });

  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `insert into users (username, email, password_hash, full_name)
       values ($1, $2, $3, $4)
       returning id, username, email, full_name`,
      [username, email, hash, fullName]
    );
    res.status(201).json({ token: sign(rows[0].id), user: rows[0] });
  } catch (err) {
    if (err.code === '23505')
      return res.status(409).json({ error: 'Username or email already taken' });
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.login = async (req, res) => {
  const body = req.body || {};
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  try {
    const { rows } = await pool.query('select * from users where email = $1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ error: 'Wrong email or password' });

    const { password_hash, ...safeUser } = user;
    res.json({ token: sign(user.id), user: safeUser });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.me = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `select id, username, email, full_name, bio, avatar_url, created_at
       from users where id = $1`,
      [req.userId]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};