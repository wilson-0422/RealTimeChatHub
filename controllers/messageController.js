const messageService = require('../services/messageService')
const { asyncHandler } = require('../middleware/errorHandler')

class MessageController {
  list = asyncHandler(async (req, res) => {
    const { limit, before } = req.query
    const messages = messageService.getMessages(Number(req.params.roomId), {
      limit: limit ? Number(limit) : 50,
      before: before ? Number(before) : undefined,
    })
    res.json(messages)
  })

  send = asyncHandler(async (req, res) => {
    const { content, type } = req.body
    const files = req.files

    const message = await messageService.createMessage({
      room_id: Number(req.params.roomId),
      user_id: req.user.id,
      content,
      type: type || 'text',
      files,
    })

    const io = req.app.get('io')
    io.to(`room:${req.params.roomId}`).emit('new_message', message)

    res.status(201).json(message)
  })

  getById = asyncHandler(async (req, res) => {
    const message = messageService.getMessageById(Number(req.params.id))
    if (!message) {
      return res.status(404).json({ error: '消息不存在' })
    }
    res.json(message)
  })
}

module.exports = new MessageController()
