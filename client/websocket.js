/**
 * Web Socket Manager - Initialized Socket.io and handles remote sync
 */
const socket = io();

class WebSocketManager {
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.init();
    }

    init() {
        socket.on('connect', () => {
            console.log('Connected to server');
        });

        // Receiving History
        socket.on('init_history', (history) => {
            this.callbacks.onHistory(history);
        });

        // User Updates
        socket.on('update_users', (users) => {
            this.callbacks.onUsersUpdate(users);
        });

        socket.on('user_joined', (user) => {
            this.callbacks.onUserJoined(user);
        });

        socket.on('user_left', (userId) => {
            this.callbacks.onUserLeft(userId);
        });

        // Drawing Broadcasts
        socket.on('draw_stroke', (action) => {
            this.callbacks.onRemoteStroke(action);
        });

        // Cursor Broadcasts
        socket.on('cursor_update', (data) => {
            this.callbacks.onCursorUpdate(data);
        });

        // Undo/Redo Broadcasts
        socket.on('undo_action', (data) => {
            this.callbacks.onUndo(data);
        });

        socket.on('redo_action', (action) => {
            this.callbacks.onRedo(action);
        });

        // Handle full clear
        socket.on('clear_canvas', () => {
            this.callbacks.onClear();
        });
    }

    emitStroke(strokeData) {
        socket.emit('draw_stroke', strokeData);
    }

    emitCursor(pos) {
        socket.emit('cursor_move', pos);
    }

    emitUndo() {
        socket.emit('undo');
    }

    emitRedo() {
        socket.emit('redo');
    }

    emitClear() {
        socket.emit('clear');
    }
}
