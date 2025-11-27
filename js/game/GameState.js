/**
 * Manages game state and history
 */
class GameState {
    constructor() {
        this.reset();
    }

    /**
     * Initialize new game state
     */
    reset() {
        this.gridSize = 11;
        this.diamonds = new Set(); // Store as string keys "x,y"
        this.player1 = {
            position: { x: 0, y: 0 },
            score: 0
        };
        this.player2 = {
            position: { x: 10, y: 10 },
            score: 0
        };
        this.currentTurn = 1; // 1 or 2
        this.history = [];
        this.isGameOver = false;
        this.winner = null;
        this.gameOverReason = null; // 'elimination', 'no_diamonds', 'max_turns', 'timeout', 'draw'
        this.turnCount = 0; // Track number of turns
    }

    /**
     * Initialize diamonds symmetrically around center (5,5)
     * @param {number} count - Number of diamond pairs (will create count*2 diamonds)
     */
    initializeDiamonds(count = 5) {
        this.diamonds.clear();
        const center = { x: 5, y: 5 };
        const placed = new Set();

        // Generate random positions
        while (this.diamonds.size < count * 2) {
            const x = Math.floor(Math.random() * 11);
            const y = Math.floor(Math.random() * 11);
            
            // Skip center and starting positions
            if ((x === 5 && y === 5) || 
                (x === 0 && y === 0) || 
                (x === 10 && y === 10)) {
                continue;
            }

            const key = `${x},${y}`;
            const symmetricX = 10 - x;
            const symmetricY = 10 - y;
            const symmetricKey = `${symmetricX},${symmetricY}`;

            // Place diamond and its symmetric pair
            if (!placed.has(key) && !placed.has(symmetricKey)) {
                // Don't place if symmetric position is the same
                if (x === symmetricX && y === symmetricY) {
                    continue;
                }

                this.diamonds.add(key);
                placed.add(key);
                
                if (x !== symmetricX || y !== symmetricY) {
                    this.diamonds.add(symmetricKey);
                    placed.add(symmetricKey);
                }
            }
        }
    }

    /**
     * Get diamond positions as array
     * @returns {Array} - Array of {x, y} objects
     */
    getDiamondPositions() {
        return Array.from(this.diamonds).map(key => {
            const [x, y] = key.split(',').map(Number);
            return { x, y };
        });
    }

    /**
     * Check if position has diamond
     * @param {Object} pos - Position {x, y}
     * @returns {boolean}
     */
    hasDiamond(pos) {
        const key = `${pos.x},${pos.y}`;
        return this.diamonds.has(key);
    }

    /**
     * Remove diamond at position
     * @param {Object} pos - Position {x, y}
     */
    removeDiamond(pos) {
        const key = `${pos.x},${pos.y}`;
        this.diamonds.delete(key);
    }

    /**
     * Get current player
     * @returns {Object} - Player object
     */
    getCurrentPlayer() {
        return this.currentTurn === 1 ? this.player1 : this.player2;
    }

    /**
     * Get enemy player
     * @returns {Object} - Enemy player object
     */
    getEnemyPlayer() {
        return this.currentTurn === 1 ? this.player2 : this.player1;
    }

    /**
     * Create board state object for bot
     * @param {number} playerNumber - 1 or 2
     * @returns {Object} - Board state
     */
    createBoardStateForBot(playerNumber) {
        const currentPlayer = playerNumber === 1 ? this.player1 : this.player2;
        const enemyPlayer = playerNumber === 1 ? this.player2 : this.player1;

        return {
            diamondPositions: this.getDiamondPositions(),
            myScore: currentPlayer.score,
            enemyScore: enemyPlayer.score,
            myPosition: { ...currentPlayer.position },
            enemyPosition: { ...enemyPlayer.position }
        };
    }

    /**
     * Save current state to history
     */
    saveToHistory() {
        this.history.push({
            turn: this.currentTurn,
            player1: {
                position: { ...this.player1.position },
                score: this.player1.score
            },
            player2: {
                position: { ...this.player2.position },
                score: this.player2.score
            },
            diamonds: new Set(this.diamonds),
            timestamp: Date.now()
        });
    }

    /**
     * Get state at history index
     * @param {number} index - History index
     * @returns {Object|null} - State object or null
     */
    getHistoryState(index) {
        if (index < 0 || index >= this.history.length) {
            return null;
        }
        return this.history[index];
    }
}

