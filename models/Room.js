const { getDatabase } = require('../config/database')

class Room {
  static findAll() {
    const db = getDatabase()
    return db
      .prepare(
        `
      SELECT r.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
        (SELECT COUNT(*) FROM room_members WHERE room_id = r.id) AS member_count
      FROM rooms r
      JOIN users u ON r.created_by = u.id
      ORDER BY r.created_at DESC
    `,
      )
      .all()
  }

  static findPublicRooms() {
    const db = getDatabase()
    return db
      .prepare(
        `
      SELECT r.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
        (SELECT COUNT(*) FROM room_members WHERE room_id = r.id) AS member_count
      FROM rooms r
      JOIN users u ON r.created_by = u.id
      WHERE r.type = 'public'
      ORDER BY r.created_at DESC
    `,
      )
      .all()
  }

  static findById(id) {
    const db = getDatabase()
    return db
      .prepare(
        `
      SELECT r.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
        (SELECT COUNT(*) FROM room_members WHERE room_id = r.id) AS member_count
      FROM rooms r
      JOIN users u ON r.created_by = u.id
      WHERE r.id = ?
    `,
      )
      .get(id)
  }

  static findUserRooms(userId) {
    const db = getDatabase()
    return db
      .prepare(
        `
      SELECT r.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
        (SELECT COUNT(*) FROM room_members WHERE room_id = r.id) AS member_count
      FROM rooms r
      JOIN users u ON r.created_by = u.id
      JOIN room_members rm ON r.id = rm.room_id
      WHERE rm.user_id = ?
      ORDER BY r.created_at DESC
    `,
      )
      .all(userId)
  }

  static create({ name, type, description, created_by }) {
    const db = getDatabase()
    const result = db
      .prepare(
        'INSERT INTO rooms (name, type, description, created_by) VALUES (?, ?, ?, ?)',
      )
      .run(name, type, description || '', created_by)
    const roomId = result.lastInsertRowid
    db.prepare('INSERT INTO room_members (room_id, user_id) VALUES (?, ?)').run(
      roomId,
      created_by,
    )
    return this.findById(roomId)
  }

  static isMember(roomId, userId) {
    const db = getDatabase()
    return (
      db
        .prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?')
        .get(roomId, userId) !== undefined
    )
  }

  static getMembers(roomId) {
    const db = getDatabase()
    return db
      .prepare(
        `
      SELECT u.id, u.username, u.nickname, u.avatar, u.status
      FROM users u
      JOIN room_members rm ON u.id = rm.user_id
      WHERE rm.room_id = ?
      ORDER BY rm.joined_at ASC
    `,
      )
      .all(roomId)
  }

  static addMember(roomId, userId) {
    const db = getDatabase()
    try {
      db.prepare(
        'INSERT OR IGNORE INTO room_members (room_id, user_id) VALUES (?, ?)',
      ).run(roomId, userId)
    } catch (e) {}
    return this.findById(roomId)
  }

  static removeMember(roomId, userId) {
    const db = getDatabase()
    db.prepare(
      'DELETE FROM room_members WHERE room_id = ? AND user_id = ?',
    ).run(roomId, userId)
  }

  static delete(roomId) {
    const db = getDatabase()
    db.prepare('DELETE FROM rooms WHERE id = ?').run(roomId)
  }
}

module.exports = Room
