const User = require('../models/User');

function registerPresenceHandlers(io, socket) {
  User.updateStatus(socket.user.id, 'online');
  socket.broadcast.emit('user_online', {
    user: { id: socket.user.id, username: socket.user.username, nickname: socket.user.nickname }
  });

  socket.on('disconnect', () => {
    User.updateStatus(socket.user.id, 'offline');
    socket.broadcast.emit('user_offline', {
      user: { id: socket.user.id, username: socket.user.username, nickname: socket.user.nickname }
    });

    if (socket.currentRoom) {
      const Room = require('../models/Room');
      Room.removeMember(socket.currentRoom, socket.user.id);
      const members = Room.getMembers(socket.currentRoom);
      io.to(`room:${socket.currentRoom}`).emit('room_members', members);
      socket.broadcast.to(`room:${socket.currentRoom}`).emit('user_left', {
        user: { id: socket.user.id, username: socket.user.username, nickname: socket.user.nickname },
        roomId: socket.currentRoom
      });
    }

    console.log(`[SOCKET] ${socket.user.username} disconnected`);
  });
}

module.exports = { registerPresenceHandlers };