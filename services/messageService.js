const Message = require('../models/Message')
const FileAttachment = require('../models/FileAttachment')
const Room = require('../models/Room')

class MessageService {
  getMessages(roomId, { limit, before } = {}) {
    return Message.findByRoom(roomId, { limit: limit || 50, before })
  }

  async createMessage({ room_id, user_id, content, type, files }) {
    const message = Message.create({
      room_id,
      user_id,
      content: content || '',
      type: type || 'text',
    })

    if (files && files.length > 0) {
      for (const file of files) {
        FileAttachment.create({
          message_id: message.id,
          file_name: file.originalname,
          file_path: `/uploads/${file.filename}`,
          mime_type: file.mimetype,
          file_size: file.size,
        })
      }
    }

    return Message.findById(message.id)
  }

  getMessageById(id) {
    return Message.findById(id)
  }
}

module.exports = new MessageService()
