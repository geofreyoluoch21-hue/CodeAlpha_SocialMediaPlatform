// Author: YourboyGeoff
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + types[file.mimetype])
});

module.exports = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    types[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG or WEBP images'))
});