/**
 * Base interface for all bots
 * Bots must extend this class and implement getNextMove
 */
class IBot {
    constructor() {
        this.name = "Unnamed Bot";
    }

    /**
     * Get the next move for the bot
     * Must be implemented by bot classes
     * @param {Object} boardState - Current board state (cloned, safe to use)
     * @param {Array} boardState.diamondPositions - Array of {x, y} positions of diamonds
     * @param {number} boardState.myScore - Current bot's score
     * @param {number} boardState.enemyScore - Enemy's score
     * @param {Object} boardState.myPosition - Current bot's position {x, y}
     * @param {Object} boardState.enemyPosition - Enemy's position {x, y}
     * @returns {Object} - Next position to move to {x, y}
     */
    getNextMove(boardState) {
        throw new Error("getNextMove must be implemented by bot class");
    }
}

