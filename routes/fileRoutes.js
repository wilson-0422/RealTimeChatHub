const { Router } = require('express');
const fileController = require('../controllers/fileController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = Router();

router.post('/upload', authenticate, upload.single('file'), fileController.upload);
router.get('/download/:filename', authenticate, fileController.download);

module.exports = router;