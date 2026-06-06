const authService = require('../services/authService')
const User = require('../models/User')

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未提供认证令牌' })
  }

  const token = authHeader.split(' ')[1]
  const decoded = authService.verifyToken(token)

  if (!decoded) {
    return res.status(401).json({ error: '认证令牌无效或已过期' })
  }

  const user = User.findById(decoded.id)
  if (!user) {
    return res.status(401).json({ error: '用户不存在' })
  }

  req.user = { id: user.id, username: user.username, nickname: user.nickname }
  next()
}

function authenticateSocket(socket, next) {
  const token = socket.handshake.auth.token || socket.handshake.query.token

  if (!token) {
    return next(new Error('未提供认证令牌'))
  }

  const decoded = authService.verifyToken(token)
  if (!decoded) {
    return next(new Error('认证令牌无效或已过期'))
  }

  const user = User.findById(decoded.id)
  if (!user) {
    return next(new Error('用户不存在'))
  }

  socket.user = {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
  }
  next()
}

module.exports = { authenticate, authenticateSocket }
