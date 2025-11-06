const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const userSockets = new Map();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    path: '/api/socket',
    addTrailingSlash: false,
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected:', socket.userId);
    
    userSockets.set(socket.userId, socket.id);

    socket.emit('connected', { userId: socket.userId });

    io.emit('user:status', { userId: socket.userId, status: 'online' });

    socket.on('message:send', (data) => {
      console.log('Message received:', data);
      
      const { chatId, participants } = data;
      
      participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          const recipientSocketId = userSockets.get(participantId);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit('message:new', data);
          }
        }
      });

      socket.emit('message:sent', { messageId: data.id, status: 'sent' });
    });

    socket.on('message:delivered', (data) => {
      const { messageId, senderId } = data;
      const senderSocketId = userSockets.get(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('message:status', { messageId, status: 'delivered' });
      }
    });

    socket.on('message:read', (data) => {
      const { messageId, senderId } = data;
      const senderSocketId = userSockets.get(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('message:status', { messageId, status: 'read' });
      }
    });

    socket.on('typing:start', (data) => {
      const { chatId, participants, username } = data;
      participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          const recipientSocketId = userSockets.get(participantId);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit('typing:start', {
              chatId,
              userId: socket.userId,
              username,
            });
          }
        }
      });
    });

    socket.on('typing:stop', (data) => {
      const { chatId, participants } = data;
      participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          const recipientSocketId = userSockets.get(participantId);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit('typing:stop', {
              chatId,
              userId: socket.userId,
            });
          }
        }
      });
    });

    socket.on('chat:created', (data) => {
      const { chat } = data;
      chat.participants.forEach(participantId => {
        if (participantId !== socket.userId) {
          const recipientSocketId = userSockets.get(participantId);
          if (recipientSocketId) {
            io.to(recipientSocketId).emit('chat:new', chat);
          }
        }
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.userId);
      userSockets.delete(socket.userId);
      io.emit('user:status', { userId: socket.userId, status: 'offline' });
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
