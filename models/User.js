const { getDatabase } = require('../config/database')

class User {
  static findAll() {
    const db = getDatabase()
    return db
      .prepare(
        'SELECT id, username, nickname, avatar, status, last_seen, created_at FROM users ORDER BY created_at DESC',
      )
      .all()
  }

  static findById(id) {
    const db = getDatabase()
    return db
      .prepare(
        'SELECT id, username, nickname, avatar, status, last_seen, created_at FROM users WHERE id = ?',
      )
      .get(id)
  }

  static findByUsername(username) {
    const db = getDatabase()
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  }

  static create({ username, password, nickname }) {
    const db = getDatabase()
    const result = db
      .prepare(
        'INSERT INTO users (username, password, nickname) VALUES (?, ?, ?)',
      )
      .run(username, password, nickname)
    return this.findById(result.lastInsertRowid)
  }

  static updateStatus(id, status) {
    const db = getDatabase()
    db.prepare(
      'UPDATE users SET status = ?, last_seen = CURRENT_TIMESTAMP WHERE id = ?',
    ).run(status, id)
    return this.findById(id)
  }

  static updateProfile(id, { nickname, avatar }) {
    const db = getDatabase()
    const updates = []
    const params = []

    if (nickname !== undefined) {
      updates.push('nickname = ?')
      params.push(nickname)
    }
    if (avatar !== undefined) {
      updates.push('avatar = ?')
      params.push(avatar)
    }

    if (updates.length === 0) return this.findById(id)

    params.push(id)
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(
      ...params,
    )
    return this.findById(id)
  }

  static search(query) {
    const db = getDatabase()
    return db
      .prepare(
        'SELECT id, username, nickname, avatar, status FROM users WHERE username LIKE ? OR nickname LIKE ? LIMIT 20',
      )
      .all(`%${query}%`, `%${query}%`)
  }
}

module.exports = User
