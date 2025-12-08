/**
 * p5.js renderer for game visualization
 */
class Renderer {
    constructor(containerId) {
        this.containerId = containerId;
        this.canvas = null;
        this.gameState = null;
        this.cellSize = 40;
        this.padding = 20;
        this.animationState = null;
    }

    /**
     * Initialize p5.js sketch
     */
    init() {
        const self = this;
        new p5(function(p5) {
            p5.setup = function() {
                const canvasWidth = self.cellSize * 11 + self.padding * 2;
                const canvasHeight = self.cellSize * 11 + self.padding * 2;
                self.canvas = p5.createCanvas(canvasWidth, canvasHeight);
                self.canvas.parent(self.containerId);
                p5.noLoop();
            };

            p5.draw = function() {
                if (self.gameState) {
                    self.drawGame(p5);
                }
            };

            self.p5Instance = p5;
        });
    }

    /**
     * Update game state and redraw
     * @param {GameState} gameState - Game state to render
     */
    updateGameState(gameState) {
        this.gameState = gameState;
        if (this.p5Instance) {
            this.p5Instance.redraw();
        }
    }

    /**
     * Draw the game
     * @param {p5} p5 - p5 instance
     */
    drawGame(p5) {
        p5.background(30, 30, 30); // VS Code dark background
        p5.stroke(62, 62, 66); // VS Code border color
        p5.strokeWeight(1);

        // Draw grid
        for (let i = 0; i <= 11; i++) {
            const pos = this.padding + i * this.cellSize;
            // Vertical lines
            p5.line(pos, this.padding, pos, this.padding + 11 * this.cellSize);
            // Horizontal lines
            p5.line(this.padding, pos, this.padding + 11 * this.cellSize, pos);
        }

        // Draw diamonds with blue color and glow effect
        const diamonds = this.gameState.getDiamondPositions();
        p5.noStroke();
        for (const diamond of diamonds) {
            const x = this.padding + diamond.x * this.cellSize + this.cellSize / 2;
            const y = this.padding + diamond.y * this.cellSize + this.cellSize / 2;
            this.drawDiamondWithGlow(p5, x, y, this.cellSize * 0.2);
        }

        // Draw players
        // Player 1 (VS Code blue)
        const p1Pos = this.gameState.player1.position;
        const p1X = this.padding + p1Pos.x * this.cellSize + this.cellSize / 2;
        const p1Y = this.padding + p1Pos.y * this.cellSize + this.cellSize / 2;
        p5.fill(0, 122, 204); // VS Code blue
        p5.stroke(255);
        p5.strokeWeight(2);
        p5.ellipse(p1X, p1Y, this.cellSize * 0.7);
        p5.fill(255);
        p5.textAlign(p5.CENTER, p5.CENTER);
        p5.textSize(14);
        p5.text('1', p1X, p1Y);

        // Player 2 (VS Code orange/red accent)
        const p2Pos = this.gameState.player2.position;
        const p2X = this.padding + p2Pos.x * this.cellSize + this.cellSize / 2;
        const p2Y = this.padding + p2Pos.y * this.cellSize + this.cellSize / 2;
        p5.fill(209, 154, 102); // VS Code orange
        p5.stroke(255);
        p5.strokeWeight(2);
        p5.ellipse(p2X, p2Y, this.cellSize * 0.7);
        p5.fill(255);
        p5.textAlign(p5.CENTER, p5.CENTER);
        p5.textSize(14);
        p5.text('2', p2X, p2Y);

        // Highlight current turn
        const currentPlayer = this.gameState.getCurrentPlayer();
        const currentPos = currentPlayer.position;
        const currentX = this.padding + currentPos.x * this.cellSize;
        const currentY = this.padding + currentPos.y * this.cellSize;
        p5.noFill();
        p5.stroke(78, 201, 176); // VS Code cyan accent
        p5.strokeWeight(3);
        p5.rect(currentX + 2, currentY + 2, this.cellSize - 4, this.cellSize - 4);
    }

    /**
     * Draw a diamond shape with glow effect
     * @param {p5} p5 - p5 instance
     * @param {number} x - Center x
     * @param {number} y - Center y
     * @param {number} size - Size
     */
    drawDiamondWithGlow(p5, x, y, size) {
        // Enable shadow for glow effect
        p5.drawingContext.shadowBlur = 15;
        p5.drawingContext.shadowColor = 'rgba(0, 122, 204, 0.8)';
        
        // Draw multiple layers for stronger glow effect (reduced size to fit in cell)
        for (let i = 3; i >= 0; i--) {
            const glowSize = size + i * 1.5;
            const alpha = 0.15 + (i * 0.2);
            p5.fill(0, 122, 204, alpha * 255);
            p5.beginShape();
            p5.vertex(x, y - glowSize);
            p5.vertex(x + glowSize, y);
            p5.vertex(x, y + glowSize);
            p5.vertex(x - glowSize, y);
            p5.endShape(p5.CLOSE);
        }
        
        // Draw main diamond
        p5.fill(0, 122, 204); // VS Code blue - matching theme
        p5.beginShape();
        p5.vertex(x, y - size);
        p5.vertex(x + size, y);
        p5.vertex(x, y + size);
        p5.vertex(x - size, y);
        p5.endShape(p5.CLOSE);
        
        // Reset shadow
        p5.drawingContext.shadowBlur = 0;
    }

    /**
     * Draw a diamond shape
     * @param {p5} p5 - p5 instance
     * @param {number} x - Center x
     * @param {number} y - Center y
     * @param {number} size - Size
     */
    drawDiamond(p5, x, y, size) {
        p5.beginShape();
        p5.vertex(x, y - size);
        p5.vertex(x + size, y);
        p5.vertex(x, y + size);
        p5.vertex(x - size, y);
        p5.endShape(p5.CLOSE);
    }

    /**
     * Get canvas instance
     * @returns {p5|null}
     */
    getCanvas() {
        return this.p5Instance;
    }
}

