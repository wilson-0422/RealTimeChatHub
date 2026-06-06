const { getDatabase } = require('../config/database')

class FileAttachment {
  static create({ message_id, file_name, file_path, mime_type, file_size }) {
    const db = getDatabase()
    const result = db
      .prepare(
        'INSERT INTO file_attachments (message_id, file_name, file_path, mime_type, file_size) VALUES (?, ?, ?, ?, ?)',
      )
      .run(message_id, file_name, file_path, mime_type, file_size)

    return db
      .prepare('SELECT * FROM file_attachments WHERE id = ?')
      .get(result.lastInsertRowid)
  }

  static findByMessage(messageId) {
    const db = getDatabase()
    return db
      .prepare('SELECT * FROM file_attachments WHERE message_id = ?')
      .all(messageId)
  }

  static deleteByMessage(messageId) {
    const db = getDatabase()
    const files = this.findByMessage(messageId)
    db.prepare('DELETE FROM file_attachments WHERE message_id = ?').run(
      messageId,
    )
    return files
  }
}

module.exports = FileAttachment
