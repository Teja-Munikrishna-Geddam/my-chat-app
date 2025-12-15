const express = require('express');
const path = require('path');
const http = require('http');

const app = express();
const server = http.createServer(app);
// const io = require('socket.io')(server);
const io = require('socket.io')(server, {
    cors: {
        origin: "*", // Allows connections from any origin
        methods: ["GET", "POST"]
    }
});

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    // When a new user joins
    socket.on('newuser', (username) => {
        socket.username = username;
        socket.broadcast.emit('update', `${username} joined the conversation!!`);
    });

    // When a user sends a chat
    socket.on('chat', (message) => {
        // Broadcast to everyone except sender
        socket.broadcast.emit('chat', message);
    });

    // When a user exits explicitly
    socket.on('exituser', (username) => {
        socket.broadcast.emit('update', `${username} left the conversation!!`);
    });

    // Handle disconnects (e.g., tab closed)
    socket.on('disconnect', () => {
        if (socket.username) {
            socket.broadcast.emit('update', `${socket.username} left the conversation!!`);
        }
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});