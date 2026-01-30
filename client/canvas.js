/**
 * Canvas Manager - Handles drawing logic and coordinate mapping
 */
class CanvasManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.points = [];
        this.currentColor = '#4ECDC4';
        this.currentWidth = 5;

        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Canvas rendering settings for smooth lines
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
    }

    resize() {
        // Save current content
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        tempCanvas.getContext('2d').drawImage(this.canvas, 0, 0);

        // Resize
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Restore content
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        this.ctx.drawImage(tempCanvas, 0, 0);
    }

    getCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        return {
            x: (clientX - rect.left) * (this.canvas.width / rect.width),
            y: (clientY - rect.top) * (this.canvas.height / rect.height)
        };
    }

    startDrawing(pos) {
        this.isDrawing = true;
        this.points = [pos];
        this.ctx.beginPath();
        this.ctx.moveTo(pos.x, pos.y);
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.currentWidth;
    }

    draw(pos) {
        if (!this.isDrawing) return;

        this.points.push(pos);

        // Simplified smoothing: draw line from last point to current
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();

        return {
            points: this.points,
            color: this.currentColor,
            width: this.currentWidth
        };
    }

    stopDrawing() {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        const finalStroke = {
            points: [...this.points],
            color: this.currentColor,
            width: this.currentWidth
        };
        this.points = [];
        return finalStroke;
    }

    /**
     * Renders a full stroke from data (received from server or history)
     */
    renderStroke(stroke) {
        const { points, color, width } = stroke.data || stroke;
        if (!points || points.length < 1) return;

        this.ctx.beginPath();
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';

        this.ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length; i++) {
            this.ctx.lineTo(points[i].x, points[i].y);
        }
        this.ctx.stroke();
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Redraws the entire canvas from history
     */
    redraw(history) {
        this.clear();
        history.forEach(action => {
            if (action.type === 'draw') {
                this.renderStroke(action);
            }
        });
    }
}
