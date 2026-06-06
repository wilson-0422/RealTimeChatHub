const { Router } = require('express')
const messageController = require('../controllers/messageController')
const { authenticate } = require('../middleware/auth')
const upload = require('../middleware/upload')

const router = Router()

router.get('/:roomId/messages', authenticate, messageController.list)
router.post(
  '/:roomId/messages',
  authenticate,
  upload.array('files', 5),
  messageController.send,
)
router.get('/messages/:id', authenticate, messageController.getById)

module.exports = router
