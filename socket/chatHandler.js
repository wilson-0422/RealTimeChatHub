const messageService = require('../services/messageService')
const Room = require('../models/Room')

function registerChatHandlers(io, socket) {
  socket.on('join_room', async (data) => {
    try {
      const roomId = Number(data.roomId)
      const room = Room.findById(roomId)

      if (!room) {
        socket.emit('error', { message: '房间不存在' })
        return
      }

      if (room.type === 'private' && !Room.isMember(roomId, socket.user.id)) {
        socket.emit('error', { message: '无法加入私密房间' })
        return
      }

      Room.addMember(roomId, socket.user.id)

      socket.join(`room:${roomId}`)
      socket.currentRoom = roomId

      const members = Room.getMembers(roomId)
      io.to(`room:${roomId}`).emit('room_members', members)

      socket.emit('room_joined', { roomId, room })

      socket.broadcast.to(`room:${roomId}`).emit('user_joined', {
        user: {
          id: socket.user.id,
          username: socket.user.username,
          nickname: socket.user.nickname,
        },
        roomId,
      })

      console.log(`[SOCKET] ${socket.user.username} joined room ${roomId}`)
    } catch (err) {
      console.error('[SOCKET] join_room error:', err.message)
      socket.emit('error', { message: err.message })
    }
  })

  socket.on('leave_room', async (data) => {
    try {
      const roomId = Number(data.roomId)

      socket.leave(`room:${roomId}`)

      if (socket.currentRoom === roomId) {
        socket.currentRoom = null
      }

      Room.removeMember(roomId, socket.user.id)

      const members = Room.getMembers(roomId)
      io.to(`room:${roomId}`).emit('room_members', members)

      socket.broadcast.to(`room:${roomId}`).emit('user_left', {
        user: {
          id: socket.user.id,
          username: socket.user.username,
          nickname: socket.user.nickname,
        },
        roomId,
      })

      console.log(`[SOCKET] ${socket.user.username} left room ${roomId}`)
    } catch (err) {
      console.error('[SOCKET] leave_room error:', err.message)
      socket.emit('error', { message: err.message })
    }
  })

  socket.on('send_message', async (data) => {
    try {
      const roomId = Number(data.roomId)
      const content = data.content
      const type = data.type || 'text'

      if (!content || !content.trim()) {
        socket.emit('error', { message: '消息内容不能为空' })
        return
      }

      if (!Room.isMember(roomId, socket.user.id)) {
        socket.emit('error', { message: '你不是该房间的成员' })
        return
      }

      const message = await messageService.createMessage({
        room_id: roomId,
        user_id: socket.user.id,
        content,
        type,
      })

      io.to(`room:${roomId}`).emit('new_message', message)
    } catch (err) {
      console.error('[SOCKET] send_message error:', err.message)
      socket.emit('error', { message: err.message })
    }
  })

  socket.on('typing_start', (data) => {
    const roomId = Number(data.roomId)
    socket.broadcast.to(`room:${roomId}`).emit('user_typing', {
      user: {
        id: socket.user.id,
        username: socket.user.username,
        nickname: socket.user.nickname,
      },
      typing: true,
      roomId,
    })
  })

  socket.on('typing_stop', (data) => {
    const roomId = Number(data.roomId)
    socket.broadcast.to(`room:${roomId}`).emit('user_typing', {
      user: {
        id: socket.user.id,
        username: socket.user.username,
        nickname: socket.user.nickname,
      },
      typing: false,
      roomId,
    })
  })
}

module.exports = { registerChatHandlers }
