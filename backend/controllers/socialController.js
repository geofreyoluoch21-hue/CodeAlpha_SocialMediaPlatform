// Author: YourboyGeoff
const pool = require('../config/db');

const isId = (v) => /^\d{1,18}$/.test(v);
const fail = (res, err) => {
  if (err.code === '23503') return res.status(404).json({ error: 'Not found' });
  if (err.code === '23514') return res.status(400).json({ error: 'You cannot follow yourself' });
  console.error(err.message);
  res.status(500).json({ error: 'Server error' });
};

const setLike = (liked) => async (req, res) => {
  const { id } = req.params;
  if (!isId(id)) return res.status(404).json({ error: 'Not found' });
  try {
    await pool.query(
      liked
        ? 'insert into likes (user_id, post_id) values ($1, $2) on conflict do nothing'
        : 'delete from likes where user_id = $1 and post_id = $2',
      [req.userId, id]
    );
    const { rows } = await pool.query(
      'select count(*)::int as likes from likes where post_id = $1', [id]
    );
    res.json({ liked, likes: rows[0].likes });
  } catch (err) { fail(res, err); }
};

const setFollow = (following) => async (req, res) => {
  try {
    const { rows } = await pool.query(
      'select id from users where username = $1', [req.params.username.toLowerCase()]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User not found' });
    await pool.query(
      following
        ? 'insert into follows (follower_id, following_id) values ($1, $2) on conflict do nothing'
        : 'delete from follows where follower_id = $1 and following_id = $2',
      [req.userId, rows[0].id]
    );
    res.json({ following });
  } catch (err) { fail(res, err); }
};

exports.like = setLike(true);
exports.unlike = setLike(false);
exports.follow = setFollow(true);
exports.unfollow = setFollow(false);