// Author: YourboyGeoff
const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const users = require('../controllers/userController');

router.put('/me', auth, users.updateProfile);
router.post('/me/avatar', auth, upload.single('avatar'), users.updateAvatar);
router.get('/:username', users.getProfile);

module.exports = router;