const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const { getDatabase } = require('./config/database');
const { authenticateSocket } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');
const { registerChatHandlers } = require('./socket/chatHandler');
const { registerPresenceHandlers } = require('./socket/presenceHandler');

const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const messageRoutes = require('./routes/messageRoutes');
const userRoutes = require('./routes/userRoutes');
const fileRoutes = require('./routes/fileRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.set('io', io);

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/files', fileRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

io.use(authenticateSocket);

io.on('connection', (socket) => {
  console.log(`[SOCKET] ${socket.user.username} connected`);

  registerPresenceHandlers(io, socket);
  registerChatHandlers(io, socket);
});

const PORT = process.env.PORT || 3000;

getDatabase();

server.listen(PORT, () => {
  console.log(`[SERVER] RealTimeChatHub running on http://localhost:${PORT}`);
});

process.on('SIGINT', () => {
  const { closeDatabase } = require('./config/database');
  closeDatabase();
  process.exit(0);
});