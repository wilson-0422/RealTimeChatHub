const userService = require('../services/userService')
const { asyncHandler } = require('../middleware/errorHandler')

class UserController {
  list = asyncHandler(async (req, res) => {
    const users = userService.getAllUsers()
    res.json(users)
  })

  getById = asyncHandler(async (req, res) => {
    const user = userService.getUserById(Number(req.params.id))
    res.json(user)
  })

  updateProfile = asyncHandler(async (req, res) => {
    const { nickname, avatar } = req.body
    const user = userService.updateProfile(req.user.id, { nickname, avatar })
    res.json(user)
  })

  search = asyncHandler(async (req, res) => {
    const { q } = req.query
    const users = userService.searchUsers(q || '')
    res.json(users)
  })
}

module.exports = new UserController()
