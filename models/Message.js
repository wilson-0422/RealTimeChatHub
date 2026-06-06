const { getDatabase } = require('../config/database')

class Message {
  static findByRoom(roomId, { limit = 50, before } = {}) {
    const db = getDatabase()
    let query = `
      SELECT m.*, u.username, u.nickname, u.avatar,
        (SELECT json_group_array(json_object(
          'id', fa.id, 'file_name', fa.file_name, 'file_path', fa.file_path,
          'mime_type', fa.mime_type, 'file_size', fa.file_size
        )) FROM file_attachments fa WHERE fa.message_id = m.id) AS attachments
      FROM messages m
      JOIN users u ON m.user_id = u.id
      WHERE m.room_id = ?
    `
    const params = [roomId]

    if (before) {
      query += ' AND m.id < ?'
      params.push(before)
    }

    query += ' ORDER BY m.created_at DESC LIMIT ?'
    params.push(limit)

    const messages = db.prepare(query).all(...params)
    return messages.map(this._formatMessage).reverse()
  }

  static create({ room_id, user_id, content, type }) {
    const db = getDatabase()
    const result = db
      .prepare(
        'INSERT INTO messages (room_id, user_id, content, type) VALUES (?, ?, ?, ?)',
      )
      .run(room_id, user_id, content, type || 'text')

    const message = db
      .prepare(
        `
      SELECT m.*, u.username, u.nickname, u.avatar
      FROM messages m
      JOIN users u ON m.user_id = u.id
      WHERE m.id = ?
    `,
      )
      .get(result.lastInsertRowid)

    return this._formatMessage(message)
  }

  static findById(id) {
    const db = getDatabase()
    const message = db
      .prepare(
        `
      SELECT m.*, u.username, u.nickname, u.avatar,
        (SELECT json_group_array(json_object(
          'id', fa.id, 'file_name', fa.file_name, 'file_path', fa.file_path,
          'mime_type', fa.mime_type, 'file_size', fa.file_size
        )) FROM file_attachments fa WHERE fa.message_id = m.id) AS attachments
      FROM messages m
      JOIN users u ON m.user_id = u.id
      WHERE m.id = ?
    `,
      )
      .get(id)

    return message ? this._formatMessage(message) : null
  }

  static _formatMessage(message) {
    if (!message) return null
    let attachments = []
    if (message.attachments && message.attachments !== '[null]') {
      try {
        attachments = JSON.parse(message.attachments)
      } catch (e) {
        attachments = []
      }
    }
    return {
      ...message,
      attachments,
    }
  }
}

module.exports = Message
