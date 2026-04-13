import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(cors());
app.use(express.json());
app.use(express.static('client'));
app.use('/map', express.static('map'));

const PORT = process.env.PORT || 3000;

const rooms = new Map();

io.on('connection', (socket) => {
  console.log(`用户连接: ${socket.id}`);

  socket.on('createRoom', (callback) => {
    const roomId = uuidv4().substring(0, 8);
    rooms.set(roomId, {
      id: roomId,
      createdAt: Date.now(),
      participants: new Map(),
      state: {
        map: 'dust2',
        elements: [],
        timing: {
          currentTime: 0,
          isPlaying: false,
          speed: 1,
          timeline: []
        },
        chat: []
      }
    });
    socket.join(roomId);
    callback({ success: true, roomId });
    console.log(`创建房间: ${roomId}`);
  });

  socket.on('joinRoom', ({ roomId, username, role }, callback) => {
    const room = rooms.get(roomId);
    if (!room) {
      callback({ success: false, message: '房间不存在' });
      return;
    }
    if (room.participants.size >= 10) {
      callback({ success: false, message: '房间已满' });
      return;
    }
    const participantId = uuidv4();
    room.participants.set(participantId, {
      id: participantId,
      socketId: socket.id,
      username,
      role,
      cursor: { x: 0, y: 0, visible: false }
    });
    socket.join(roomId);
    io.to(roomId).emit('participantJoined', {
      participantId,
      username,
      role,
      participants: Array.from(room.participants.values())
    });
    callback({ success: true, participantId });
    console.log(`用户 ${username} 加入房间: ${roomId}`);
  });

  socket.on('leaveRoom', ({ roomId, participantId }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.participants.delete(participantId);
      socket.leave(roomId);
      io.to(roomId).emit('participantLeft', { participantId });
      if (room.participants.size === 0) {
        setTimeout(() => {
          if (room.participants.size === 0) {
            rooms.delete(roomId);
            console.log(`房间 ${roomId} 已删除`);
          }
        }, 60000);
      }
    }
  });

  socket.on('updateState', ({ roomId, participantId, state }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.state = state;
      socket.to(roomId).emit('stateUpdated', {
        participantId,
        state
      });
    }
  });

  socket.on('syncElement', ({ roomId, participantId, element }) => {
    const room = rooms.get(roomId);
    if (room) {
      const existingIndex = room.state.elements.findIndex(e => e.id === element.id);
      if (existingIndex >= 0) {
        room.state.elements[existingIndex] = element;
      } else {
        room.state.elements.push(element);
      }
      socket.to(roomId).emit('elementSynced', {
        participantId,
        element
      });
    }
  });

  socket.on('deleteElement', ({ roomId, participantId, elementId }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.state.elements = room.state.elements.filter(e => e.id !== elementId);
      socket.to(roomId).emit('elementDeleted', {
        participantId,
        elementId
      });
    }
  });

  socket.on('clearBoard', ({ roomId, participantId }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.state.elements = [];
      socket.to(roomId).emit('boardCleared', { participantId });
    }
  });

  socket.on('updateCursor', ({ roomId, participantId, cursor }) => {
    const room = rooms.get(roomId);
    if (room) {
      const participant = room.participants.get(participantId);
      if (participant) {
        participant.cursor = cursor;
        socket.to(roomId).emit('cursorUpdated', {
          participantId,
          cursor
        });
      }
    }
  });

  socket.on('chatMessage', ({ roomId, participantId, message }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.state.chat.push({
        participantId,
        message,
        timestamp: Date.now()
      });
      io.to(roomId).emit('chatMessage', {
        participantId,
        message,
        timestamp: Date.now()
      });
    }
  });

  socket.on('updateTiming', ({ roomId, participantId, timing }) => {
    const room = rooms.get(roomId);
    if (room) {
      room.state.timing = timing;
      socket.to(roomId).emit('timingUpdated', {
        participantId,
        timing
      });
    }
  });

  socket.on('saveTactic', ({ roomId, participantId, name, state }) => {
    const room = rooms.get(roomId);
    if (room) {
      if (!room.tactics) {
        room.tactics = [];
      }
      room.tactics.push({
        id: uuidv4(),
        name,
        state,
        savedAt: Date.now(),
        savedBy: participantId
      });
      io.to(roomId).emit('tacticSaved', {
        participantId,
        tactics: room.tactics
      });
    }
  });

  socket.on('loadTactic', ({ roomId, participantId, tacticId }) => {
    const room = rooms.get(roomId);
    if (room && room.tactics) {
      const tactic = room.tactics.find(t => t.id === tacticId);
      if (tactic) {
        io.to(roomId).emit('tacticLoaded', {
          participantId,
          tactic
        });
      }
    }
  });

  socket.on('getTactics', ({ roomId, participantId }, callback) => {
    const room = rooms.get(roomId);
    if (room) {
      callback({
        tactics: room.tactics || []
      });
    }
  });

  socket.on('disconnect', () => {
    console.log(`用户断开: ${socket.id}`);
    rooms.forEach((room, roomId) => {
      const participant = Array.from(room.participants.values())
        .find(p => p.socketId === socket.id);
      if (participant) {
        room.participants.delete(participant.id);
        socket.leave(roomId);
        io.to(roomId).emit('participantLeft', { participantId: participant.id });
        if (room.participants.size === 0) {
          setTimeout(() => {
            if (room.participants.size === 0) {
              rooms.delete(roomId);
              console.log(`房间 ${roomId} 已删除`);
            }
          }, 60000);
        }
      }
    });
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.get('/api/rooms', (req, res) => {
  res.json({
    rooms: Array.from(rooms.entries()).map(([id, room]) => ({
      id,
      participantCount: room.participants.size,
      createdAt: room.createdAt
    }))
  });
});

server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`CS2 战术沙盘协同系统已启动`);
});
