/**
 * Manages the global drawing state.
 * Implements a linear history with Undo/Redo capabilities.
 */
class DrawingState {
    constructor() {
        this.history = [];      // Array of all valid actions (draw events)
        this.undoStack = [];    // Array of undone actions (for redo)
    }

    /**
     * Adds a new drawing action to history.
     * Clears the undo stack because a new branch of history is created.
     * @param {Object} action - { type: 'draw', userId, data: { points, color, size }, id }
     */
    addAction(action) {
        this.history.push(action);
        this.undoStack = []; // Clear redo stack on new action
        // Optional: Limit history size if memory becomes an issue
        // if (this.history.length > 5000) this.history.shift();
    }

    /**
     * Global Undo: Removes the last action from history and moves it to undoStack.
     * @returns {Object|null} The undone action, or null if nothing to undo.
     */
    undo() {
        if (this.history.length === 0) return null;
        const action = this.history.pop();
        this.undoStack.push(action);
        return action;
    }

    /**
     * Global Redo: Restores the last undone action.
     * @returns {Object|null} The redone action, or null if nothing to redo.
     */
    redo() {
        if (this.undoStack.length === 0) return null;
        const action = this.undoStack.pop();
        this.history.push(action);
        return action;
    }

    /**
     * Returns the full history for syncing new clients.
     * @returns {Array} List of all actions.
     */
    getHistory() {
        return this.history;
    }
    
    /**
     * Clears all history (optional, for admin/debug)
     */
    clear() {
        this.history = [];
        this.undoStack = [];
    }
}

module.exports = new DrawingState();
