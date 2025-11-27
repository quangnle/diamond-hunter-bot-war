/**
 * Game rules and validation
 */
class GameRules {
    /**
     * Check if game should end
     * @param {GameState} gameState - Current game state
     * @returns {Object} - {isOver: boolean, winner: number|null, reason: string}
     */
    static checkGameOver(gameState) {
        // Check if players are on same position (elimination)
        if (gameState.player1.position.x === gameState.player2.position.x &&
            gameState.player1.position.y === gameState.player2.position.y) {
            // The player who just moved wins (they eliminated the enemy)
            return {
                isOver: true,
                winner: gameState.currentTurn,
                reason: 'elimination'
            };
        }

        // Check if no diamonds left
        if (gameState.diamonds.size === 0) {
            // Winner is player with higher score
            if (gameState.player1.score > gameState.player2.score) {
                return {
                    isOver: true,
                    winner: 1,
                    reason: 'no_diamonds'
                };
            } else if (gameState.player2.score > gameState.player1.score) {
                return {
                    isOver: true,
                    winner: 2,
                    reason: 'no_diamonds'
                };
            } else {
                return {
                    isOver: true,
                    winner: null, // Draw
                    reason: 'no_diamonds'
                };
            }
        }

        // Check if reached max turns (100)
        if (gameState.turnCount >= 100) {
            // Winner is player with higher score
            if (gameState.player1.score > gameState.player2.score) {
                return {
                    isOver: true,
                    winner: 1,
                    reason: 'max_turns'
                };
            } else if (gameState.player2.score > gameState.player1.score) {
                return {
                    isOver: true,
                    winner: 2,
                    reason: 'max_turns'
                };
            } else {
                return {
                    isOver: true,
                    winner: null, // Draw
                    reason: 'max_turns'
                };
            }
        }

        return {
            isOver: false,
            winner: null,
            reason: null
        };
    }

    /**
     * Process a move and update game state
     * @param {GameState} gameState - Game state
     * @param {Object} newPosition - New position {x, y}
     * @returns {Object} - {success: boolean, collectedDiamond: boolean, eliminated: boolean}
     */
    static processMove(gameState, newPosition) {
        const currentPlayer = gameState.getCurrentPlayer();
        const enemyPlayer = gameState.getEnemyPlayer();

        // Validate move
        if (!ValidationUtils.isValidMove(currentPlayer.position, newPosition)) {
            return {
                success: false,
                error: 'Invalid move'
            };
        }

        // Check if moving to enemy position (elimination)
        const eliminated = newPosition.x === enemyPlayer.position.x &&
                          newPosition.y === enemyPlayer.position.y;

        // Update position
        currentPlayer.position = { ...newPosition };

        // Check for diamond collection
        let collectedDiamond = false;
        if (gameState.hasDiamond(newPosition)) {
            currentPlayer.score++;
            gameState.removeDiamond(newPosition);
            collectedDiamond = true;
        }

        return {
            success: true,
            collectedDiamond,
            eliminated
        };
    }
}

