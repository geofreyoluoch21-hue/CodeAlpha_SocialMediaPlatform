// Author: YourboyGeoff
const fs = require('fs/promises');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const isId = (v) => /^\d{1,18}$/.test(v);
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const fail = (res, err) => {
  console.error(err.message);
  res.status(500).json({ error: 'Server error' });
};

// The feed is public; a valid token only tells us which posts you liked
const viewerId = (req) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    return jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return null;
  }
};

exports.getFeed = async (req, res) => {
  const username = text(req.query.username).toLowerCase() || null;
  try {
    const { rows } = await pool.query(
      `select p.id, p.content, p.image_url, p.created_at,
              u.username, u.full_name, u.avatar_url,
              (select count(*)::int from comments where post_id = p.id) as comments,
              (select count(*)::int from likes where post_id = p.id) as likes,
              exists(select 1 from likes where post_id = p.id and user_id = $2::bigint) as liked
       from posts p join users u on u.id = p.user_id
       where $1::text is null or u.username = $1
       order by p.created_at desc limit 50`,
      [username, viewerId(req)]
    );
    res.json(rows);
  } catch (err) { fail(res, err); }
};

exports.createPost = async (req, res) => {
  const content = text((req.body || {}).content);
  if (!content || content.length > 1000) {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'Post must be 1-1000 characters' });
  }
  try {
    const { rows } = await pool.query(
      `insert into posts (user_id, content, image_url)
       values ($1, $2, $3) returning *`,
      [req.userId, content, req.file ? `/uploads/${req.file.filename}` : null]
    );
    res.status(201).json(rows[0]);
  } catch (err) { fail(res, err); }
};

exports.deletePost = async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Post not found' });
  try {
    const { rowCount } = await pool.query(
      'delete from posts where id = $1 and user_id = $2',
      [req.params.id, req.userId]
    );
    if (!rowCount) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) { fail(res, err); }
};

exports.getComments = async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Post not found' });
  try {
    const { rows } = await pool.query(
      `select c.id, c.content, c.created_at, u.username, u.full_name, u.avatar_url
       from comments c join users u on u.id = c.user_id
       where c.post_id = $1 order by c.created_at`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { fail(res, err); }
};

exports.addComment = async (req, res) => {
  const content = text((req.body || {}).content);
  if (!isId(req.params.id)) return res.status(404).json({ error: 'Post not found' });
  if (!content || content.length > 500)
    return res.status(400).json({ error: 'Comment must be 1-500 characters' });
  try {
    const { rows } = await pool.query(
      `insert into comments (post_id, user_id, content)
       values ($1, $2, $3) returning *`,
      [req.params.id, req.userId, content]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'Post not found' });
    fail(res, err);
  }
};
