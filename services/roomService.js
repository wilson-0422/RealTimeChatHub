const Room = require('../models/Room');
const User = require('../models/User');

class RoomService {
  getPublicRooms() {
    return Room.findPublicRooms();
  }

  getAllRooms() {
    return Room.findAll();
  }

  getRoomById(id) {
    const room = Room.findById(id);
    if (!room) {
      throw new Error('房间不存在');
    }
    return room;
  }

  getUserRooms(userId) {
    return Room.findUserRooms(userId);
  }

  createRoom({ name, type, description }, userId) {
    if (!name || !name.trim()) {
      throw new Error('房间名称不能为空');
    }
    return Room.create({
      name: name.trim(),
      type: type || 'public',
      description: description || '',
      created_by: userId
    });
  }

  joinRoom(roomId, userId) {
    const room = Room.findById(roomId);
    if (!room) {
      throw new Error('房间不存在');
    }

    if (room.type === 'private') {
      throw new Error('私密房间需要通过邀请加入');
    }

    return Room.addMember(roomId, userId);
  }

  leaveRoom(roomId, userId) {
    Room.removeMember(roomId, userId);
  }

  getRoomMembers(roomId) {
    return Room.getMembers(roomId);
  }

  deleteRoom(roomId, userId) {
    const room = Room.findById(roomId);
    if (!room) {
      throw new Error('房间不存在');
    }
    if (room.created_by !== userId) {
      throw new Error('只有创建者可以删除房间');
    }
    Room.delete(roomId);
  }
}

module.exports = new RoomService();