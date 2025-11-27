/**
 * MiniMax Bot with Alpha-Beta Pruning
 * Uses minimax algorithm with depth 5 and alpha-beta pruning for optimal moves
 */
class MiniMax5 extends IBot {
    constructor() {
        super();
        this.name = "MiniMax5";
        this.maxDepth = 5;
    }

    /**
     * Get next move using minimax with alpha-beta pruning
     * @param {Object} boardState - Current board state
     * @returns {Object} - Next position {x, y}
     */
    getNextMove(boardState) {
        const myPos = boardState.myPosition;
        const validMoves = this.getValidMoves(myPos);
        
        if (validMoves.length === 0) {
            return myPos;
        }

        let bestMove = validMoves[0];
        let bestValue = -Infinity;
        let alpha = -Infinity;
        const beta = Infinity;

        // Try each valid move and find the best one
        for (const move of validMoves) {
            // Create new state after this move
            const moveResult = this.simulateMove(boardState, move, true);
            
            // If this move eliminates enemy, it's the best move
            if (moveResult.eliminated) {
                return move;
            }
            
            // Evaluate with minimax
            const value = this.minimax(moveResult.state, this.maxDepth - 1, alpha, beta, false);
            
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }
            
            alpha = Math.max(alpha, bestValue);
            if (beta <= alpha) {
                break; // Alpha-beta pruning
            }
        }

        return bestMove;
    }

    /**
     * Minimax algorithm with alpha-beta pruning
     * @param {Object} state - Game state
     * @param {number} depth - Remaining depth
     * @param {number} alpha - Alpha value for pruning
     * @param {number} beta - Beta value for pruning
     * @param {boolean} isMaximizing - True if maximizing player (this bot)
     * @returns {number} - Evaluation value
     */
    minimax(state, depth, alpha, beta, isMaximizing) {
        // Terminal conditions
        if (depth === 0) {
            return this.evaluate(state);
        }

        // Check if game is over
        const gameOver = this.isGameOver(state);
        if (gameOver.isOver) {
            return this.evaluateTerminal(state, gameOver);
        }

        const currentPos = isMaximizing ? state.myPosition : state.enemyPosition;
        const validMoves = this.getValidMoves(currentPos);

        if (validMoves.length === 0) {
            return this.evaluate(state);
        }

        if (isMaximizing) {
            let maxValue = -Infinity;
            for (const move of validMoves) {
                const moveResult = this.simulateMove(state, move, true);
                const newState = moveResult.state;
                
                // Check if this move wins (elimination)
                if (moveResult.eliminated) {
                    return 10000; // Immediate win
                }
                
                const value = this.minimax(newState, depth - 1, alpha, beta, false);
                maxValue = Math.max(maxValue, value);
                alpha = Math.max(alpha, value);
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            return maxValue;
        } else {
            let minValue = Infinity;
            for (const move of validMoves) {
                const moveResult = this.simulateMove(state, move, false);
                const newState = moveResult.state;
                
                // Check if enemy move wins (we lose)
                if (moveResult.eliminated) {
                    return -10000; // Immediate loss
                }
                
                const value = this.minimax(newState, depth - 1, alpha, beta, true);
                minValue = Math.min(minValue, value);
                beta = Math.min(beta, value);
                if (beta <= alpha) {
                    break; // Alpha-beta pruning
                }
            }
            return minValue;
        }
    }

    /**
     * Evaluate game state
     * @param {Object} state - Game state
     * @returns {number} - Evaluation score (higher is better for this bot)
     */
    evaluate(state) {
        let score = 0;

        // Score difference (most important)
        score += (state.myScore - state.enemyScore) * 100;

        // Diamond collection potential
        const myDiamondDistance = this.getNearestDiamondDistance(state.myPosition, state.diamondPositions);
        const enemyDiamondDistance = this.getNearestDiamondDistance(state.enemyPosition, state.diamondPositions);
        
        if (state.diamondPositions.length > 0) {
            // Prefer being closer to diamonds
            if (myDiamondDistance < enemyDiamondDistance) {
                score += (enemyDiamondDistance - myDiamondDistance) * 10;
            } else {
                score -= (myDiamondDistance - enemyDiamondDistance) * 10;
            }
        }

        // Aggressive: try to eliminate enemy if close
        const distanceToEnemy = this.manhattanDistance(state.myPosition, state.enemyPosition);
        if (distanceToEnemy <= 2) {
            score += (3 - distanceToEnemy) * 50; // Bonus for being close to enemy
        }

        // Defensive: avoid being too close to enemy if we're ahead
        if (state.myScore > state.enemyScore && distanceToEnemy <= 1) {
            score -= 30; // Penalty for being too close when ahead
        }

        // Diamond count (more diamonds = more opportunities)
        score += state.diamondPositions.length * 5;

        return score;
    }

    /**
     * Evaluate terminal state (game over)
     * @param {Object} state - Game state
     * @param {Object} gameOver - Game over info
     * @returns {number} - Terminal evaluation
     */
    evaluateTerminal(state, gameOver) {
        if (gameOver.winner === 'me') {
            return 10000; // Win
        } else if (gameOver.winner === 'enemy') {
            return -10000; // Loss
        } else {
            // Draw - evaluate by score
            return (state.myScore - state.enemyScore) * 1000;
        }
    }

    /**
     * Check if game is over
     * @param {Object} state - Game state
     * @returns {Object} - {isOver: boolean, winner: 'me'|'enemy'|null}
     */
    isGameOver(state) {
        // Check elimination (shouldn't happen in simulation as we check before)
        if (state.myPosition.x === state.enemyPosition.x && 
            state.myPosition.y === state.enemyPosition.y) {
            return { isOver: true, winner: null };
        }

        // Check no diamonds
        if (state.diamondPositions.length === 0) {
            if (state.myScore > state.enemyScore) {
                return { isOver: true, winner: 'me' };
            } else if (state.enemyScore > state.myScore) {
                return { isOver: true, winner: 'enemy' };
            } else {
                return { isOver: true, winner: null }; // Draw
            }
        }

        return { isOver: false, winner: null };
    }

    /**
     * Simulate a move and return new state
     * @param {Object} state - Current state
     * @param {Object} move - Move position {x, y}
     * @param {boolean} isMyMove - True if this bot's move
     * @returns {Object} - {state: new state, eliminated: boolean}
     */
    simulateMove(state, move, isMyMove) {
        // Deep clone state
        const newState = {
            myPosition: { ...state.myPosition },
            enemyPosition: { ...state.enemyPosition },
            myScore: state.myScore,
            enemyScore: state.enemyScore,
            diamondPositions: state.diamondPositions.map(d => ({ ...d }))
        };

        let eliminated = false;

        if (isMyMove) {
            // Check for elimination BEFORE moving (moving to enemy position)
            if (move.x === newState.enemyPosition.x && move.y === newState.enemyPosition.y) {
                eliminated = true;
            }
            
            newState.myPosition = { ...move };
            
            // Check for diamond collection
            const diamondIndex = newState.diamondPositions.findIndex(
                d => d.x === move.x && d.y === move.y
            );
            if (diamondIndex !== -1) {
                newState.myScore++;
                newState.diamondPositions.splice(diamondIndex, 1);
            }
        } else {
            // Check for elimination BEFORE moving (enemy moving to my position)
            if (move.x === newState.myPosition.x && move.y === newState.myPosition.y) {
                eliminated = true;
            }
            
            newState.enemyPosition = { ...move };
            
            // Check for diamond collection
            const diamondIndex = newState.diamondPositions.findIndex(
                d => d.x === move.x && d.y === move.y
            );
            if (diamondIndex !== -1) {
                newState.enemyScore++;
                newState.diamondPositions.splice(diamondIndex, 1);
            }
        }

        return { state: newState, eliminated };
    }

    /**
     * Get valid moves from a position
     * @param {Object} pos - Position {x, y}
     * @returns {Array} - Array of valid move positions
     */
    getValidMoves(pos) {
        const moves = [
            { x: pos.x, y: pos.y - 1 }, // up
            { x: pos.x, y: pos.y + 1 }, // down
            { x: pos.x - 1, y: pos.y }, // left
            { x: pos.x + 1, y: pos.y }  // right
        ].filter(m => m.x >= 0 && m.x < 11 && m.y >= 0 && m.y < 11);

        return moves;
    }

    /**
     * Get distance to nearest diamond
     * @param {Object} pos - Position
     * @param {Array} diamonds - Array of diamond positions
     * @returns {number} - Manhattan distance
     */
    getNearestDiamondDistance(pos, diamonds) {
        if (diamonds.length === 0) {
            return Infinity;
        }

        let minDistance = Infinity;
        for (const diamond of diamonds) {
            const distance = this.manhattanDistance(pos, diamond);
            minDistance = Math.min(minDistance, distance);
        }

        return minDistance;
    }

    /**
     * Calculate Manhattan distance between two positions
     * @param {Object} pos1 - First position
     * @param {Object} pos2 - Second position
     * @returns {number} - Manhattan distance
     */
    manhattanDistance(pos1, pos2) {
        return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
    }
}

