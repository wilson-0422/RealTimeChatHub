const User = require('../models/User')

class UserService {
  getAllUsers() {
    return User.findAll()
  }

  getUserById(id) {
    const user = User.findById(id)
    if (!user) {
      throw new Error('用户不存在')
    }
    return user
  }

  updateStatus(userId, status) {
    return User.updateStatus(userId, status)
  }

  updateProfile(userId, { nickname, avatar }) {
    return User.updateProfile(userId, { nickname, avatar })
  }

  searchUsers(query) {
    if (!query || !query.trim()) {
      return []
    }
    return User.search(query.trim())
  }
}

module.exports = new UserService()
