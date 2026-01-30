const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const drawingState = require('./drawing-state');
const roomManager = require('./rooms');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files from the client directory
app.use(express.static(path.join(__dirname, '../client')));

const PORT = process.env.PORT || 5005;

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // 1. Initialize User
    const user = roomManager.addUser(socket.id);

    // 2. Send initial state to the new user
    // Send current drawing history
    socket.emit('init_history', drawingState.getHistory());
    // Send list of currently connected users (for cursors/avatars)
    socket.emit('update_users', roomManager.getUsers());

    // 3. Broadcast new user to everyone else
    socket.broadcast.emit('user_joined', user);

    // Handle incoming drawing events
    socket.on('draw_stroke', (strokeData) => {
        // strokeData: { points: [{x,y},...], color, width }
        const action = {
            type: 'draw',
            userId: socket.id,
            timestamp: Date.now(),
            data: strokeData
        };

        // Save to history
        drawingState.addAction(action);

        // Broadcast to all other clients immediately
        socket.broadcast.emit('draw_stroke', action);
    });

    // Handle cursor movement
    socket.on('cursor_move', (pos) => {
        roomManager.updateCursor(socket.id, pos.x, pos.y);
        // Broadcast cursor update (exclude sender to save bandwidth? 
        // Or include if we want to show our own 'networked' cursor, but usually we don't)
        socket.broadcast.emit('cursor_update', { userId: socket.id, pos });
    });

    // Handle Undo
    socket.on('undo', () => {
        const undoneAction = drawingState.undo();
        if (undoneAction) {
            // Broadcast undo event so clients can remove the last stroke
            io.emit('undo_action', { actionId: undoneAction.timestamp }); // Using timestamp as simplistic ID
        }
    });

    // Handle Redo
    socket.on('redo', () => {
        const redoneAction = drawingState.redo();
        if (redoneAction) {
            io.emit('redo_action', redoneAction);
        }
    });

    // Handle Clear
    socket.on('clear', () => {
        drawingState.clear();
        io.emit('clear_canvas');
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        roomManager.removeUser(socket.id);
        io.emit('user_left', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
