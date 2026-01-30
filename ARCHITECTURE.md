# CollabCanvas Architecture

## Overview
CollabCanvas is a real-time collaborative drawing application built using Node.js, Socket.io, and the HTML5 Canvas API. It follows a client-server architecture with event-driven synchronization.

## System Components

### 1. Server (Node.js + Express + Socket.io)
The server acts as the central coordinator and source of truth for the drawing state.
- **`server.js`**: Initializes the HTTP server and Socket.io. Manages client connections and broadcasts events.
- **`rooms.js`**: Manages connected users, assigning them unique IDs and random colors.
- **`drawing-state.js`**: Maintains a global history stack of drawing actions (strokes). This allows new users to see the current state of the canvas upon joining.

### 2. Client (Vanilla JavaScript + HTML5 Canvas)
The frontend is built without external drawing libraries to satisfy the core requirements.
- **`index.html / style.css`**: Defines the UI structure (toolbar, canvas) with a modern dark theme and glassmorphism.
- **`canvas.js`**: Encapsulates drawing logic. Handles coordinate mapping from screen pixels to canvas coordinates to ensure accuracy regardless of scaling.
- **`websocket.js`**: Manages the Socket.io client connection and maps incoming/outgoing events to application logic.
- **`main.js`**: The main orchestrator that binds UI interactions to drawing and communication layers.

## Core Workflows

### Drawing Synchronization
1. **User Starts Drawing**: A `mousedown` event triggers local drawing state.
2. **User Moves Mouse**: Points are captured and rendered locally on the canvas.
3. **User Releases Mouse**: The full stroke (points, color, width) is serialized and emitted to the server via `draw_stroke`.
4. **Server Receives Stroke**: The server adds the stroke to the `drawingState` history and broadcasts it to all other connected clients.
5. **Other Clients Receive Stroke**: Remote clients render the stroke using their local `canvasManager`.

### Global History & Undo/Redo
The server maintains a linear history stack.
- **Undo**: When a user triggers "Undo", the server pops the last action from the main history stack and pushes it to an `undoStack`. It then broadcasts an `undo_action` event with the ID of the removed stroke. All clients then discard the stroke and redraw their canvas from the updated history.
- **Redo**: The server pops from the `undoStack` and pushes back to `history`, broadcasting the restoration.

### Ghost Cursors
Client mouse positions are emitted via `cursor_move` events. Other clients receive these and update the position of absolute-positioned `div` elements representing remote users' cursors.

## Data Structures
- **Stroke Action**: `{ type: 'draw', userId, timestamp, data: { points, color, width } }`
- **User Object**: `{ id, color, x, y }`
