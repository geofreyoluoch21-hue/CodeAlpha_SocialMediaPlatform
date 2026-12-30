// Author: YourboyGeoff
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const fields = 'id, username, full_name, bio, avatar_url, created_at';
const fail = (res, err) => {
  console.error(err.message);
  res.status(500).json({ error: 'Server error' });
};

// Profiles are public; a valid token tells us whether you follow this person
const viewerId = (req) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    return jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return null;
  }
};

exports.getProfile = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `select ${fields},
         (select count(*)::int from posts where user_id = users.id) as posts,
         (select count(*)::int from follows where following_id = users.id) as followers,
         (select count(*)::int from follows where follower_id = users.id) as following,
         exists(select 1 from follows
                where following_id = users.id and follower_id = $2::bigint) as is_following
       from users where username = $1`,
      [req.params.username.toLowerCase(), viewerId(req)]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) { fail(res, err); }
};

exports.updateProfile = async (req, res) => {
  const { full_name, bio } = req.body || {};
  if (typeof full_name !== 'string' || !full_name.trim() || full_name.trim().length > 100)
    return res.status(400).json({ error: 'Full name is required (max 100)' });
  if (typeof bio !== 'string' || bio.trim().length > 300)
    return res.status(400).json({ error: 'Bio must be text (max 300)' });
  try {
    const { rows } = await pool.query(
      `update users set full_name = $1, bio = $2 where id = $3 returning ${fields}`,
      [full_name.trim(), bio.trim(), req.userId]
    );
    res.json(rows[0]);
  } catch (err) { fail(res, err); }
};

exports.updateAvatar = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose an image' });
  try {
    const { rows } = await pool.query(
      `update users set avatar_url = $1 where id = $2 returning ${fields}`,
      [`/uploads/${req.file.filename}`, req.userId]
    );
    res.json(rows[0]);
  } catch (err) { fail(res, err); }
};
