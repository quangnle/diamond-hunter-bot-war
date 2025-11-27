/**
 * Safely executes bot moves with error handling and timeout
 */
class BotExecutor {
    static MOVE_TIMEOUT = 1000; // 1 second timeout

    /**
     * Execute bot's getNextMove with safety measures
     * @param {IBot} bot - Bot instance
     * @param {Object} boardState - Cloned board state
     * @returns {Promise<Object>} - Next move position {x, y}
     */
    static async executeMove(bot, boardState) {
        // Ensure boardState is cloned
        const clonedState = CloneUtils.cloneBoardState(boardState);

        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Bot move timeout'));
            }, this.MOVE_TIMEOUT);

            try {
                // Execute bot move
                const move = bot.getNextMove(clonedState);
                
                clearTimeout(timeout);
                
                // Validate move format
                if (!move || typeof move.x !== 'number' || typeof move.y !== 'number') {
                    reject(new Error('Bot returned invalid move format'));
                    return;
                }

                resolve(move);
            } catch (error) {
                clearTimeout(timeout);
                reject(new Error(`Bot error: ${error.message}`));
            }
        });
    }

    /**
     * Execute bot move with fallback to random move on error
     * @param {IBot} bot - Bot instance
     * @param {Object} boardState - Board state
     * @param {Object} currentPosition - Current bot position
     * @returns {Promise<Object>} - Valid move position
     * @throws {Error} - Throws timeout error if bot times out (should not be caught)
     */
    static async executeMoveSafe(bot, boardState, currentPosition) {
        try {
            const move = await this.executeMove(bot, boardState);
            
            // Validate move is legal
            if (ValidationUtils.validateBotMove(move, currentPosition)) {
                return move;
            } else {
                console.warn('Bot returned invalid move, using random move');
                return this.getRandomValidMove(currentPosition);
            }
        } catch (error) {
            // If timeout, re-throw to let GameEngine handle it (bot loses)
            if (error.message && error.message.includes('timeout')) {
                throw error;
            }
            
            console.error('Bot execution error:', error.message);
            // Fallback to random move for other errors
            return this.getRandomValidMove(currentPosition);
        }
    }

    /**
     * Get a random valid move from current position
     * @param {Object} position - Current position
     * @returns {Object} - Random valid move
     */
    static getRandomValidMove(position) {
        const validMoves = ValidationUtils.getValidMoves(position);
        if (validMoves.length === 0) {
            // Should never happen, but return current position as fallback
            return { ...position };
        }
        const randomIndex = Math.floor(Math.random() * validMoves.length);
        return validMoves[randomIndex];
    }
}

