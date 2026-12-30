// Author: YourboyGeoff
const router = require('express').Router();
const auth = require('../middleware/auth');
const social = require('../controllers/socialController');

router.post('/posts/:id/like', auth, social.like);
router.delete('/posts/:id/like', auth, social.unlike);
router.post('/users/:username/follow', auth, social.follow);
router.delete('/users/:username/follow', auth, social.unfollow);

module.exports = router;