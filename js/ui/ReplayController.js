/**
 * Controls game replay functionality
 */
class ReplayController {
    constructor(gameEngine, renderer) {
        this.gameEngine = gameEngine;
        this.renderer = renderer;
        this.isPlaying = false;
        this.currentHistoryIndex = 0;
        this.playSpeed = 5; // Steps per second
        this.playInterval = null;
    }

    /**
     * Start replay
     */
    startReplay() {
        if (this.isPlaying) {
            return;
        }

        this.isPlaying = true;
        this.currentHistoryIndex = 0;
        this.playNextStep();
    }

    /**
     * Play next step in replay
     */
    playNextStep() {
        if (!this.isPlaying) {
            return;
        }

        const history = this.gameEngine.gameState.history;
        if (this.currentHistoryIndex >= history.length) {
            this.stopReplay();
            return;
        }

        // Restore state from history
        const state = history[this.currentHistoryIndex];
        this.restoreState(state);

        this.currentHistoryIndex++;

        // Schedule next step
        const delay = 1000 / this.playSpeed;
        this.playInterval = setTimeout(() => {
            this.playNextStep();
        }, delay);
    }

    /**
     * Stop replay
     */
    stopReplay() {
        this.isPlaying = false;
        if (this.playInterval) {
            clearTimeout(this.playInterval);
            this.playInterval = null;
        }
    }

    /**
     * Pause replay
     */
    pauseReplay() {
        this.isPlaying = false;
        if (this.playInterval) {
            clearTimeout(this.playInterval);
            this.playInterval = null;
        }
    }

    /**
     * Go to previous step
     */
    previousStep() {
        this.pauseReplay();
        if (this.currentHistoryIndex > 0) {
            this.currentHistoryIndex--;
            const history = this.gameEngine.gameState.history;
            const state = history[this.currentHistoryIndex];
            this.restoreState(state);
        }
    }

    /**
     * Go to next step
     */
    nextStep() {
        this.pauseReplay();
        const history = this.gameEngine.gameState.history;
        if (this.currentHistoryIndex < history.length - 1) {
            this.currentHistoryIndex++;
            const state = history[this.currentHistoryIndex];
            this.restoreState(state);
        }
    }

    /**
     * Restore game state from history
     * @param {Object} state - History state
     */
    restoreState(state) {
        this.gameEngine.gameState.player1 = {
            position: { ...state.player1.position },
            score: state.player1.score
        };
        this.gameEngine.gameState.player2 = {
            position: { ...state.player2.position },
            score: state.player2.score
        };
        // Clone diamonds Set properly
        this.gameEngine.gameState.diamonds = new Set(state.diamonds);
        this.gameEngine.gameState.currentTurn = state.turn;
        this.gameEngine.gameState.isGameOver = false;
        this.gameEngine.gameState.winner = null;

        // Update renderer
        if (this.renderer) {
            this.renderer.updateGameState(this.gameEngine.gameState);
        }
    }

    /**
     * Set replay speed
     * @param {number} speed - Steps per second
     */
    setSpeed(speed) {
        this.playSpeed = speed;
        if (this.isPlaying) {
            this.pauseReplay();
            this.startReplay();
        }
    }

    /**
     * Reset replay
     */
    reset() {
        this.pauseReplay();
        this.currentHistoryIndex = 0;
    }
}

