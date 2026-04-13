const { Server } = require('socket.io');
const io = new Server(3000, {
    cors: { origin: "*" }
});

io.on('connection', (socket) => {
    console.log('用户连接：', socket.id);

    socket.on('create', (room) => {
        socket.join(room);
    });

    socket.on('join', (room) => {
        socket.join(room);
    });

    socket.on('sync', (data) => {
        socket.to(data.room).emit('sync', data);
    });

    socket.on('clear', (room) => {
        socket.to(room).emit('sync', { type: 'clear' });
    });
});

console.log('多人同步服务运行在：http://localhost:3000');