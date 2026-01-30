/**
 * Manages connected users.
 */
class RoomManager {
    constructor() {
        this.users = new Map(); // socketId -> { id, color, x, y }
    }

    /**
     * Adds a user to the room.
     * @param {string} socketId 
     * @returns {Object} The new user object.
     */
    addUser(socketId) {
        const color = this.getRandomColor();
        const user = {
            id: socketId,
            color: color,
            x: 0,
            y: 0
        };
        this.users.set(socketId, user);
        return user;
    }

    /**
     * Removes a user.
     * @param {string} socketId 
     */
    removeUser(socketId) {
        this.users.delete(socketId);
    }

    /**
     * Updates a user's cursor position.
     * @param {string} socketId 
     * @param {number} x 
     * @param {number} y 
     */
    updateCursor(socketId, x, y) {
        const user = this.users.get(socketId);
        if (user) {
            user.x = x;
            user.y = y;
        }
    }

    /**
     * Returns all connected users.
     * @returns {Array}
     */
    getUsers() {
        return Array.from(this.users.values());
    }

    getUser(socketId) {
        return this.users.get(socketId);
    }

    getRandomColor() {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD',
            '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#2ECC71'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
}

module.exports = new RoomManager();
