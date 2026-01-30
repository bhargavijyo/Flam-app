/**
 * Main Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const canvasManager = new CanvasManager('drawingCanvas');
    const remoteCursors = document.getElementById('remoteCursors');
    const userList = document.getElementById('userList');
    const userCount = document.getElementById('userCount');
    const statusToast = document.getElementById('statusToast');

    // UI Elements
    const colorPicker = document.getElementById('colorPicker');
    const brushSize = document.getElementById('brushSize');
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    const clearBtn = document.getElementById('clearBtn');

    let history = [];

    // Initialize WebSockets
    const ws = new WebSocketManager({
        onHistory: (serverHistory) => {
            history = serverHistory;
            canvasManager.redraw(history);
        },
        onUsersUpdate: (users) => {
            updateUserList(users);
            updateRemoteCursors(users);
        },
        onUserJoined: (user) => {
            showToast(`${user.id.substring(0, 5)} joined`);
        },
        onUserLeft: (userId) => {
            const cursor = document.getElementById(`cursor-${userId}`);
            if (cursor) cursor.remove();
        },
        onRemoteStroke: (action) => {
            history.push(action);
            canvasManager.renderStroke(action);
        },
        onCursorUpdate: (data) => {
            updateSingleCursor(data.userId, data.pos);
        },
        onUndo: (data) => {
            // Simplistic: find action by timestamp and redraw everything
            history = history.filter(a => a.timestamp !== data.actionId);
            canvasManager.redraw(history);
        },
        onRedo: (action) => {
            history.push(action);
            canvasManager.renderStroke(action);
        },
        onClear: () => {
            history = [];
            canvasManager.clear();
            showToast("Canvas cleared by another user");
        }
    });

    // --- Input Handling ---

    canvasManager.canvas.addEventListener('mousedown', (e) => {
        const pos = canvasManager.getCoordinates(e);
        canvasManager.startDrawing(pos);
    });

    window.addEventListener('mousemove', (e) => {
        const pos = canvasManager.getCoordinates(e);
        if (canvasManager.isDrawing) {
            canvasManager.draw(pos);
        }
        // Always emit cursor position
        ws.emitCursor(pos);
    });

    window.addEventListener('mouseup', () => {
        if (canvasManager.isDrawing) {
            const stroke = canvasManager.stopDrawing();
            if (stroke) {
                ws.emitStroke(stroke);
            }
        }
    });

    // Touch Support
    canvasManager.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const pos = canvasManager.getCoordinates(e);
        canvasManager.startDrawing(pos);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
        const pos = canvasManager.getCoordinates(e);
        if (canvasManager.isDrawing) {
            canvasManager.draw(pos);
        }
        ws.emitCursor(pos);
    }, { passive: false });

    window.addEventListener('touchend', () => {
        if (canvasManager.isDrawing) {
            const stroke = canvasManager.stopDrawing();
            if (stroke) ws.emitStroke(stroke);
        }
    });

    // --- UI Listeners ---

    colorPicker.addEventListener('input', (e) => {
        canvasManager.currentColor = e.target.value;
    });

    brushSize.addEventListener('input', (e) => {
        canvasManager.currentWidth = parseInt(e.target.value);
    });

    undoBtn.addEventListener('click', () => ws.emitUndo());
    redoBtn.addEventListener('click', () => ws.emitRedo());
    clearBtn.addEventListener('click', () => {
        if (confirm("Clear local canvas? This won't affect others unless the server supports global clear.")) {
            ws.emitClear();
        }
    });

    // Shortcuts
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'z') ws.emitUndo();
        if (e.ctrlKey && e.key === 'y') ws.emitRedo();
    });

    // --- Helper Functions ---

    function updateUserList(users) {
        userList.innerHTML = '';
        users.forEach(u => {
            const bubble = document.createElement('div');
            bubble.className = 'user-bubble';
            bubble.style.backgroundColor = u.color;
            bubble.title = u.id;
            bubble.innerText = u.id.substring(0, 1).toUpperCase();
            userList.appendChild(bubble);
        });
        userCount.innerText = `${users.length} Connected`;
    }

    function updateRemoteCursors(users) {
        // Just ensuring cursors exist for all users
        users.forEach(u => {
            if (u.id === socket.id) return; // Don't show own ghost cursor
            getOrCreateCursor(u.id, u.color);
        });
    }

    function updateSingleCursor(userId, pos) {
        if (userId === socket.id) return;
        const cursor = getOrCreateCursor(userId);
        cursor.style.left = `${pos.x}px`;
        cursor.style.top = `${pos.y}px`;
    }

    function getOrCreateCursor(userId, color) {
        let cursor = document.getElementById(`cursor-${userId}`);
        if (!cursor) {
            cursor = document.createElement('div');
            cursor.id = `cursor-${userId}`;
            cursor.className = 'remote-cursor';

            const point = document.createElement('div');
            point.className = 'cursor-point';
            if (color) point.style.backgroundColor = color;

            const label = document.createElement('div');
            label.className = 'cursor-label';
            if (color) label.style.backgroundColor = color;
            label.innerText = userId.substring(0, 5);

            cursor.appendChild(point);
            cursor.appendChild(label);
            remoteCursors.appendChild(cursor);
        }
        return cursor;
    }

    function showToast(msg) {
        statusToast.innerText = msg;
        statusToast.classList.remove('hidden');
        setTimeout(() => statusToast.classList.add('hidden'), 3000);
    }
});
