class ChatSocket {
  constructor(token, onEvent) {
    this.token = token;
    this.onEvent = onEvent;
    this.socket = null;
    this.connected = false;
  }

  connect() {
    this.socket = io(window.location.origin, {
      auth: { token: this.token }
    });

    this.socket.on('connect', () => {
      this.connected = true;
      this.onEvent('connected');
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      this.onEvent('disconnected');
    });

    this.socket.on('new_message', (message) => {
      this.onEvent('new_message', message);
    });

    this.socket.on('user_typing', (data) => {
      this.onEvent('user_typing', data);
    });

    this.socket.on('user_joined', (data) => {
      this.onEvent('user_joined', data);
    });

    this.socket.on('user_left', (data) => {
      this.onEvent('user_left', data);
    });

    this.socket.on('room_members', (members) => {
      this.onEvent('room_members', members);
    });

    this.socket.on('room_joined', (data) => {
      this.onEvent('room_joined', data);
    });

    this.socket.on('user_online', (data) => {
      this.onEvent('user_online', data);
    });

    this.socket.on('user_offline', (data) => {
      this.onEvent('user_offline', data);
    });

    this.socket.on('error', (error) => {
      this.onEvent('error', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  joinRoom(roomId) {
    this.socket.emit('join_room', { roomId });
  }

  leaveRoom(roomId) {
    this.socket.emit('leave_room', { roomId });
  }

  sendMessage(roomId, content, type = 'text') {
    this.socket.emit('send_message', { roomId, content, type });
  }

  startTyping(roomId) {
    this.socket.emit('typing_start', { roomId });
  }

  stopTyping(roomId) {
    this.socket.emit('typing_stop', { roomId });
  }
}