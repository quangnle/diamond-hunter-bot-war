/**
 * Main UI controller that manages user interactions
 */
class UIController {
    constructor(gameEngine, renderer, replayController) {
        this.gameEngine = gameEngine;
        this.renderer = renderer;
        this.replayController = replayController;
        this.bot1 = null;
        this.bot2 = null;
        this.isGameRunning = false;

        this.initializeElements();
        this.attachEventListeners();
        this.setupGameCallbacks();
    }

    /**
     * Initialize DOM element references
     */
    initializeElements() {
        // Bot file inputs
        this.bot1FileInput = document.getElementById('bot1-file');
        this.bot2FileInput = document.getElementById('bot2-file');
        
        // Bot status displays
        this.bot1Status = document.getElementById('bot1-status');
        this.bot2Status = document.getElementById('bot2-status');
        this.bot1Name = document.getElementById('bot1-name');
        this.bot2Name = document.getElementById('bot2-name');
        
        // Control buttons
        this.playBtn = document.getElementById('play-btn');
        this.resetBtn = document.getElementById('reset-btn');
        
        // Replay controls
        this.replayControls = document.getElementById('replay-controls');
        this.replayPrevBtn = document.getElementById('replay-prev');
        this.replayPlayBtn = document.getElementById('replay-play');
        this.replayPauseBtn = document.getElementById('replay-pause');
        this.replayNextBtn = document.getElementById('replay-next');
        this.replaySpeedSlider = document.getElementById('replay-speed');
        this.speedValue = document.getElementById('speed-value');
        
        // Game info displays
        this.score1 = document.getElementById('score1');
        this.score2 = document.getElementById('score2');
        this.turnInfo = document.getElementById('turn-info');
        this.gameStatus = document.getElementById('game-status');
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Bot file loading
        this.bot1FileInput.addEventListener('change', (e) => {
            this.loadBot(e.target.files[0], 1);
        });
        
        this.bot2FileInput.addEventListener('change', (e) => {
            this.loadBot(e.target.files[0], 2);
        });

        // Control buttons
        this.playBtn.addEventListener('click', () => {
            this.startGame();
        });

        this.resetBtn.addEventListener('click', () => {
            this.resetGame();
        });

        // Replay controls
        this.replayPrevBtn.addEventListener('click', () => {
            this.replayController.previousStep();
        });

        this.replayPlayBtn.addEventListener('click', () => {
            this.replayController.startReplay();
        });

        this.replayPauseBtn.addEventListener('click', () => {
            this.replayController.pauseReplay();
        });

        this.replayNextBtn.addEventListener('click', () => {
            this.replayController.nextStep();
        });

        this.replaySpeedSlider.addEventListener('input', (e) => {
            const speed = parseInt(e.target.value);
            this.speedValue.textContent = speed;
            this.replayController.setSpeed(speed);
        });
    }

    /**
     * Setup game engine callbacks
     */
    setupGameCallbacks() {
        this.gameEngine.onStateChange = (gameState) => {
            this.updateUI(gameState);
            this.renderer.updateGameState(gameState);
        };

        this.gameEngine.onGameOver = (gameState) => {
            this.handleGameOver(gameState);
        };
    }

    /**
     * Load bot from file
     * @param {File} file - Bot file
     * @param {number} botNumber - 1 or 2
     */
    async loadBot(file, botNumber) {
        const statusEl = botNumber === 1 ? this.bot1Status : this.bot2Status;
        const nameEl = botNumber === 1 ? this.bot1Name : this.bot2Name;

        statusEl.textContent = 'Loading...';
        statusEl.className = 'bot-status pending';

        try {
            const bot = await BotLoader.loadBot(file);
            
            if (botNumber === 1) {
                this.bot1 = bot;
            } else {
                this.bot2 = bot;
            }

            statusEl.textContent = 'Loaded';
            statusEl.className = 'bot-status loaded';
            
            // Update both bot names in case of duplicates
            if (this.bot1) {
                const bot1Name = this.getUniqueBotName(this.bot1.name || 'Unnamed Bot', 1);
                this.bot1Name.textContent = bot1Name;
            }
            if (this.bot2) {
                const bot2Name = this.getUniqueBotName(this.bot2.name || 'Unnamed Bot', 2);
                this.bot2Name.textContent = bot2Name;
            }

            // Update score labels with bot names
            this.updateScoreLabels();

            // Enable play button if both bots are loaded
            if (this.bot1 && this.bot2) {
                this.playBtn.disabled = false;
            }

        } catch (error) {
            statusEl.textContent = `Error: ${error.message}`;
            statusEl.className = 'bot-status error';
            nameEl.textContent = '-';
            console.error('Bot loading error:', error);
        }
    }

    /**
     * Get unique bot name, adding number suffix if duplicate
     * @param {string} name - Bot name
     * @param {number} botNumber - Bot number (1 or 2)
     * @returns {string} - Unique bot name
     */
    getUniqueBotName(name, botNumber) {
        const otherBot = botNumber === 1 ? this.bot2 : this.bot1;
        
        if (!otherBot) {
            return name;
        }

        const otherBotName = otherBot.name || 'Unnamed Bot';
        
        // If names are the same, add number suffix
        if (name === otherBotName) {
            return `${name} ${botNumber}`;
        }

        return name;
    }

    /**
     * Update score labels with bot names
     */
    updateScoreLabels() {
        const scoreLabel1 = document.getElementById('score-label1');
        const scoreLabel2 = document.getElementById('score-label2');
        const score1 = document.getElementById('score1');
        const score2 = document.getElementById('score2');
        
        const bot1Name = this.bot1 ? this.getUniqueBotName(this.bot1.name || 'Unnamed Bot', 1) : 'Bot 1';
        const bot2Name = this.bot2 ? this.getUniqueBotName(this.bot2.name || 'Unnamed Bot', 2) : 'Bot 2';
        
        // Update labels while preserving score spans
        const score1Value = score1.textContent;
        const score2Value = score2.textContent;
        
        scoreLabel1.innerHTML = `${bot1Name}: <span id="score1">${score1Value}</span>`;
        scoreLabel2.innerHTML = `${bot2Name}: <span id="score2">${score2Value}</span>`;
        
        // Re-assign references
        this.score1 = document.getElementById('score1');
        this.score2 = document.getElementById('score2');
    }

    /**
     * Start game
     */
    async startGame() {
        if (!this.bot1 || !this.bot2) {
            alert('Please load both bots before playing!');
            return;
        }

        if (this.isGameRunning) {
            return;
        }

        this.isGameRunning = true;
        this.playBtn.disabled = true;
        this.resetBtn.disabled = true;
        this.gameStatus.textContent = 'Playing...';

        // Set bots
        this.gameEngine.setBots(this.bot1, this.bot2);

        // Run game
        const result = await this.gameEngine.runFullGame(async (turnResult, turnCount) => {
            // Update UI after each turn
            this.updateUI(this.gameEngine.gameState);
        });

        this.isGameRunning = false;
        this.playBtn.disabled = false;
        this.resetBtn.disabled = false;

        // Show replay controls
        this.replayControls.style.display = 'flex';
        this.replayController.reset();

        // Display result
        if (result.error) {
            this.gameStatus.textContent = `Error: ${result.error}`;
        } else {
            if (result.winner) {
                const winnerBot = result.winner === 1 ? this.bot1 : this.bot2;
                const winnerName = this.getUniqueBotName(winnerBot.name || 'Unnamed Bot', result.winner);
                let reasonText = 'Unknown';
                if (result.reason === 'elimination') {
                    reasonText = 'Elimination';
                } else if (result.reason === 'no_diamonds') {
                    reasonText = 'No Diamonds';
                } else if (result.reason === 'max_turns') {
                    reasonText = 'Max Turns (100)';
                } else if (result.reason === 'timeout') {
                    const timeoutBot = result.timeoutPlayer === 1 ? this.bot1 : this.bot2;
                    const timeoutName = this.getUniqueBotName(timeoutBot.name || 'Unnamed Bot', result.timeoutPlayer);
                    reasonText = `Timeout (${timeoutName})`;
                }
                this.gameStatus.textContent = `${winnerName} wins! (${reasonText})`;
            } else {
                this.gameStatus.textContent = 'Draw!';
            }
        }
    }

    /**
     * Reset game
     */
    resetGame() {
        this.isGameRunning = false;
        this.gameEngine.initializeGame();
        this.replayController.reset();
        this.replayControls.style.display = 'none';
        this.updateUI(this.gameEngine.gameState);
        this.gameStatus.textContent = 'Ready';
    }

    /**
     * Update UI with game state
     * @param {GameState} gameState - Current game state
     */
    updateUI(gameState) {
        this.score1.textContent = gameState.player1.score;
        this.score2.textContent = gameState.player2.score;

        if (gameState.isGameOver) {
            if (gameState.winner) {
                const winnerBot = gameState.winner === 1 ? this.bot1 : this.bot2;
                if (winnerBot) {
                    const winnerName = this.getUniqueBotName(winnerBot.name || 'Unnamed Bot', gameState.winner);
                    this.turnInfo.textContent = `${winnerName} wins!`;
                } else {
                    this.turnInfo.textContent = `Player ${gameState.winner} wins!`;
                }
            } else {
                this.turnInfo.textContent = 'Draw!';
            }
        } else {
            const currentBot = gameState.currentTurn === 1 ? this.bot1 : this.bot2;
            if (currentBot) {
                const botName = this.getUniqueBotName(currentBot.name || 'Unnamed Bot', gameState.currentTurn);
                this.turnInfo.textContent = `Turn: ${botName}`;
            } else {
                this.turnInfo.textContent = `Turn: Player ${gameState.currentTurn}`;
            }
        }
    }

    /**
     * Handle game over
     * @param {GameState} gameState - Final game state
     */
    handleGameOver(gameState) {
        this.updateUI(gameState);
    }
}

