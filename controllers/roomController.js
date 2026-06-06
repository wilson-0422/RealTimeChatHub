const roomService = require('../services/roomService')
const { asyncHandler } = require('../middleware/errorHandler')

class RoomController {
  list = asyncHandler(async (req, res) => {
    const rooms = roomService.getAllRooms()
    res.json(rooms)
  })

  listPublic = asyncHandler(async (req, res) => {
    const rooms = roomService.getPublicRooms()
    res.json(rooms)
  })

  myRooms = asyncHandler(async (req, res) => {
    const rooms = roomService.getUserRooms(req.user.id)
    res.json(rooms)
  })

  getById = asyncHandler(async (req, res) => {
    const room = roomService.getRoomById(Number(req.params.id))
    res.json(room)
  })

  create = asyncHandler(async (req, res) => {
    const { name, type, description } = req.body
    const room = roomService.createRoom(
      { name, type, description },
      req.user.id,
    )
    res.status(201).json(room)
  })

  join = asyncHandler(async (req, res) => {
    const room = roomService.joinRoom(Number(req.params.id), req.user.id)
    res.json(room)
  })

  leave = asyncHandler(async (req, res) => {
    roomService.leaveRoom(Number(req.params.id), req.user.id)
    res.json({ message: '已退出房间' })
  })

  members = asyncHandler(async (req, res) => {
    const members = roomService.getRoomMembers(Number(req.params.id))
    res.json(members)
  })

  remove = asyncHandler(async (req, res) => {
    roomService.deleteRoom(Number(req.params.id), req.user.id)
    res.json({ message: '房间已删除' })
  })
}

module.exports = new RoomController()
