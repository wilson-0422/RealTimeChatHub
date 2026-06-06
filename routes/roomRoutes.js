const { Router } = require('express')
const roomController = require('../controllers/roomController')
const { authenticate } = require('../middleware/auth')

const router = Router()

router.get('/', authenticate, roomController.list)
router.get('/public', authenticate, roomController.listPublic)
router.get('/mine', authenticate, roomController.myRooms)
router.get('/:id', authenticate, roomController.getById)
router.post('/', authenticate, roomController.create)
router.post('/:id/join', authenticate, roomController.join)
router.post('/:id/leave', authenticate, roomController.leave)
router.get('/:id/members', authenticate, roomController.members)
router.delete('/:id', authenticate, roomController.remove)

module.exports = router
