const authService = require('../services/authService')
const { asyncHandler } = require('../middleware/errorHandler')

class AuthController {
  register = asyncHandler(async (req, res) => {
    const { username, password, nickname } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' })
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: '用户名长度应在3-20个字符之间' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度不能少于6个字符' })
    }

    const result = await authService.register({ username, password, nickname })
    res.status(201).json(result)
  })

  login = asyncHandler(async (req, res) => {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' })
    }

    const result = await authService.login({ username, password })
    res.json(result)
  })

  me = asyncHandler(async (req, res) => {
    const user = authService.getCurrentUser(req.user.id)
    if (!user) {
      return res.status(404).json({ error: '用户不存在' })
    }
    const { password, ...safeUser } = user
    res.json(safeUser)
  })
}

module.exports = new AuthController()
