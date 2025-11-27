/**
 * Utility functions for validating game moves and states
 */
class ValidationUtils {
    /**
     * Check if a position is within the 11x11 grid
     * @param {Object} pos - Position {x, y}
     * @returns {boolean}
     */
    static isValidPosition(pos) {
        return pos && 
               typeof pos.x === 'number' && 
               typeof pos.y === 'number' &&
               pos.x >= 0 && pos.x < 11 &&
               pos.y >= 0 && pos.y < 11;
    }

    /**
     * Check if a move is valid (exactly 1 step in 4 directions)
     * @param {Object} from - Starting position {x, y}
     * @param {Object} to - Target position {x, y}
     * @returns {boolean}
     */
    static isValidMove(from, to) {
        if (!this.isValidPosition(from) || !this.isValidPosition(to)) {
            return false;
        }

        const dx = Math.abs(to.x - from.x);
        const dy = Math.abs(to.y - from.y);

        // Must move exactly 1 step in one direction
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
    }

    /**
     * Get all valid moves from a position
     * @param {Object} pos - Current position {x, y}
     * @returns {Array} - Array of valid move positions
     */
    static getValidMoves(pos) {
        if (!this.isValidPosition(pos)) {
            return [];
        }

        const moves = [];
        const directions = [
            { x: 0, y: -1 }, // up
            { x: 0, y: 1 },  // down
            { x: -1, y: 0 }, // left
            { x: 1, y: 0 }   // right
        ];

        for (const dir of directions) {
            const newPos = { x: pos.x + dir.x, y: pos.y + dir.y };
            if (this.isValidPosition(newPos)) {
                moves.push(newPos);
            }
        }

        return moves;
    }

    /**
     * Validate bot move response
     * @param {Object} move - Move object from bot
     * @param {Object} currentPos - Current player position
     * @returns {boolean}
     */
    static validateBotMove(move, currentPos) {
        if (!move || typeof move.x !== 'number' || typeof move.y !== 'number') {
            return false;
        }

        return this.isValidMove(currentPos, move);
    }
}

