/**
 * Example bot implementation
 * This bot demonstrates how to create a bot that extends IBot
 */
class ExampleBot extends IBot {
    constructor() {
        super();
        this.name = "Example Bot";
    }

    /**
     * Simple strategy: move towards nearest diamond
     * @param {Object} boardState - Current board state
     * @returns {Object} - Next position {x, y}
     */
    getNextMove(boardState) {
        const myPos = boardState.myPosition;
        const diamonds = boardState.diamondPositions;
        
        // If no diamonds, move randomly
        if (diamonds.length === 0) {
            return this.getRandomMove(myPos);
        }

        // Find nearest diamond
        let nearestDiamond = null;
        let minDistance = Infinity;

        for (const diamond of diamonds) {
            const distance = Math.abs(diamond.x - myPos.x) + Math.abs(diamond.y - myPos.y);
            if (distance < minDistance) {
                minDistance = distance;
                nearestDiamond = diamond;
            }
        }

        // Move towards nearest diamond
        const dx = nearestDiamond.x - myPos.x;
        const dy = nearestDiamond.y - myPos.y;

        // Prefer horizontal movement if equal distance
        if (Math.abs(dx) > 0) {
            return { x: myPos.x + Math.sign(dx), y: myPos.y };
        } else if (Math.abs(dy) > 0) {
            return { x: myPos.x, y: myPos.y + Math.sign(dy) };
        }

        // Fallback to random move
        return this.getRandomMove(myPos);
    }

    /**
     * Get a random valid move
     * @param {Object} pos - Current position
     * @returns {Object} - Random move position
     */
    getRandomMove(pos) {
        const moves = [
            { x: pos.x, y: pos.y - 1 }, // up
            { x: pos.x, y: pos.y + 1 }, // down
            { x: pos.x - 1, y: pos.y }, // left
            { x: pos.x + 1, y: pos.y }  // right
        ].filter(m => m.x >= 0 && m.x < 11 && m.y >= 0 && m.y < 11);

        if (moves.length === 0) {
            return pos; // Should never happen
        }

        return moves[Math.floor(Math.random() * moves.length)];
    }
}

