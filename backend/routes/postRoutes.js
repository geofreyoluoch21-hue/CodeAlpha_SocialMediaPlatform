// Author: YourboyGeoff
const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const posts = require('../controllers/postController');

router.get('/', posts.getFeed);
router.post('/', auth, upload.single('image'), posts.createPost);
router.delete('/:id', auth, posts.deletePost);
router.get('/:id/comments', posts.getComments);
router.post('/:id/comments', auth, posts.addComment);

module.exports = router;