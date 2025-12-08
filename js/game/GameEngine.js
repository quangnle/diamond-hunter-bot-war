/**
 * Main game engine that orchestrates the game
 */
class GameEngine {
    constructor() {
        this.gameState = new GameState();
        this.bot1 = null;
        this.bot2 = null;
        this.isRunning = false;
        this.onStateChange = null; // Callback for state changes
        this.onGameOver = null; // Callback for game over
    }

    /**
     * Set bots
     * @param {IBot} bot1 - First bot
     * @param {IBot} bot2 - Second bot
     */
    setBots(bot1, bot2) {
        this.bot1 = bot1;
        this.bot2 = bot2;
    }

    /**
     * Initialize new game
     */
    initializeGame() {
        this.gameState.reset();
        this.gameState.initializeDiamonds(10); // 10 pairs = 20 diamonds
        this.gameState.saveToHistory();
        this.isRunning = false;
    }

    /**
     * Run a single turn
     * @returns {Promise<Object>} - Turn result
     */
    async runTurn() {
        if (this.isRunning) {
            return { error: 'Game is already running' };
        }

        this.isRunning = true;

        try {
            const currentBot = this.gameState.currentTurn === 1 ? this.bot1 : this.bot2;
            
            if (!currentBot) {
                throw new Error('Bot not set for current player');
            }

            // Get board state for bot
            const boardState = this.gameState.createBoardStateForBot(this.gameState.currentTurn);

            // Execute bot move
            const currentPlayer = this.gameState.getCurrentPlayer();
            let nextPosition;
            
            try {
                nextPosition = await BotExecutor.executeMoveSafe(
                    currentBot,
                    boardState,
                    currentPlayer.position
                );
            } catch (error) {
                // Check if it's a timeout error
                if (error.message && error.message.includes('timeout')) {
                    // Bot timed out - they lose immediately
                    const losingPlayer = this.gameState.currentTurn;
                    const winningPlayer = losingPlayer === 1 ? 2 : 1;
                    
                    this.gameState.isGameOver = true;
                    this.gameState.winner = winningPlayer;
                    this.gameState.gameOverReason = 'timeout';
                    this.gameState.saveToHistory();
                    
                    if (this.onStateChange) {
                        this.onStateChange(this.gameState);
                    }
                    if (this.onGameOver) {
                        this.onGameOver(this.gameState);
                    }
                    
                    this.isRunning = false;
                    return {
                        success: true,
                        gameOver: true,
                        winner: winningPlayer,
                        reason: 'timeout',
                        timeoutPlayer: losingPlayer
                    };
                }
                // Re-throw other errors
                throw error;
            }

            // Process move
            const moveResult = GameRules.processMove(this.gameState, nextPosition);

            if (!moveResult.success) {
                throw new Error(moveResult.error || 'Move failed');
            }

            // Check for elimination
            if (moveResult.eliminated) {
                this.gameState.isGameOver = true;
                this.gameState.winner = this.gameState.currentTurn;
                this.gameState.gameOverReason = 'elimination';
                this.gameState.saveToHistory();
                
                if (this.onStateChange) {
                    this.onStateChange(this.gameState);
                }
                if (this.onGameOver) {
                    this.onGameOver(this.gameState);
                }
                
                this.isRunning = false;
                return {
                    success: true,
                    gameOver: true,
                    winner: this.gameState.winner,
                    reason: 'elimination'
                };
            }

            // Increment turn count
            this.gameState.turnCount++;

            // Check game over conditions
            const gameOverCheck = GameRules.checkGameOver(this.gameState);
            if (gameOverCheck.isOver) {
                this.gameState.isGameOver = true;
                this.gameState.winner = gameOverCheck.winner;
                this.gameState.gameOverReason = gameOverCheck.reason;
            } else {
                // Switch turn
                this.gameState.currentTurn = this.gameState.currentTurn === 1 ? 2 : 1;
            }

            // Save to history
            this.gameState.saveToHistory();

            // Notify state change
            if (this.onStateChange) {
                this.onStateChange(this.gameState);
            }

            // Notify game over if applicable
            if (this.gameState.isGameOver && this.onGameOver) {
                this.onGameOver(this.gameState);
            }

            this.isRunning = false;

            return {
                success: true,
                move: nextPosition,
                collectedDiamond: moveResult.collectedDiamond,
                gameOver: this.gameState.isGameOver,
                winner: this.gameState.winner
            };

        } catch (error) {
            this.isRunning = false;
            console.error('Turn execution error:', error);
            return {
                error: error.message
            };
        }
    }

    /**
     * Run full game simulation
     * @param {Function} onTurnComplete - Callback after each turn
     * @returns {Promise<Object>} - Final game result
     */
    async runFullGame(onTurnComplete = null) {
        this.initializeGame();

        if (this.onStateChange) {
            this.onStateChange(this.gameState);
        }

        let turnCount = 0;
        const maxTurns = 500; // Safety limit

        while (!this.gameState.isGameOver && turnCount < maxTurns) {
            const result = await this.runTurn();
            
            if (result.error) {
                return { error: result.error };
            }

            turnCount++;

            if (onTurnComplete) {
                await onTurnComplete(result, turnCount);
            }

            // Small delay for visualization
            await new Promise(resolve => setTimeout(resolve, 100));

            if (result.gameOver) {
                break;
            }
        }

        if (turnCount >= maxTurns) {
            console.warn('Game reached max turns limit');
        }

        return {
            winner: this.gameState.winner,
            reason: this.gameState.gameOverReason,
            player1Score: this.gameState.player1.score,
            player2Score: this.gameState.player2.score,
            turnCount
        };
    }

    /**
     * Run full game simulation without graphics (no delays, no UI updates)
     * @returns {Promise<Object>} - Final game result
     */
    async runFullGameNoGraphics() {
        this.initializeGame();

        // Temporarily disable callbacks to avoid UI updates
        const originalOnStateChange = this.onStateChange;
        const originalOnGameOver = this.onGameOver;
        this.onStateChange = null;
        this.onGameOver = null;

        let turnCount = 0;
        const maxTurns = 500; // Safety limit

        while (!this.gameState.isGameOver && turnCount < maxTurns) {
            const result = await this.runTurn();
            
            if (result.error) {
                // Restore callbacks
                this.onStateChange = originalOnStateChange;
                this.onGameOver = originalOnGameOver;
                return { error: result.error };
            }

            turnCount++;

            if (result.gameOver) {
                break;
            }
        }

        if (turnCount >= maxTurns) {
            console.warn('Game reached max turns limit');
        }

        // Restore callbacks
        this.onStateChange = originalOnStateChange;
        this.onGameOver = originalOnGameOver;

        return {
            winner: this.gameState.winner,
            reason: this.gameState.gameOverReason,
            player1Score: this.gameState.player1.score,
            player2Score: this.gameState.player2.score,
            turnCount,
            timeoutPlayer: this.gameState.gameOverReason === 'timeout' ? 
                (this.gameState.winner === 1 ? 2 : 1) : null
        };
    }

    /**
     * Get current game state (cloned)
     * @returns {Object} - Cloned game state
     */
    getGameState() {
        return CloneUtils.deepClone(this.gameState);
    }
}

