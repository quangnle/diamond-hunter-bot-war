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
        this.simulateBtn = document.getElementById('simulate-btn');
        
        // Modal elements
        this.statsModal = document.getElementById('stats-modal');
        this.modalClose = document.getElementById('modal-close');
        this.statsContent = document.getElementById('stats-content');
        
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

        this.simulateBtn.addEventListener('click', () => {
            this.simulate100Games();
        });

        // Modal close
        this.modalClose.addEventListener('click', () => {
            this.closeStatsModal();
        });

        // Close modal when clicking outside
        this.statsModal.addEventListener('click', (e) => {
            if (e.target === this.statsModal) {
                this.closeStatsModal();
            }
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

            // Enable play and simulate buttons if both bots are loaded
            if (this.bot1 && this.bot2) {
                this.playBtn.disabled = false;
                this.simulateBtn.disabled = false;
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

    /**
     * Simulate 100 games without graphics
     */
    async simulate100Games() {
        if (!this.bot1 || !this.bot2) {
            alert('Please load both bots before simulating!');
            return;
        }

        if (this.isGameRunning) {
            return;
        }

        // Disable button and show loading
        this.simulateBtn.disabled = true;
        this.showStatsModal();
        this.statsContent.innerHTML = '<div class="loading-text">Running simulation... Please wait...</div>';

        // Set bots
        this.gameEngine.setBots(this.bot1, this.bot2);

        const stats = {
            bot1Wins: 0,
            bot2Wins: 0,
            draws: 0,
            bot1TotalScore: 0,
            bot2TotalScore: 0,
            totalTurns: 0,
            reasons: {
                elimination: { bot1: 0, bot2: 0 },
                no_diamonds: { bot1: 0, bot2: 0 },
                max_turns: { bot1: 0, bot2: 0 },
                timeout: { bot1: 0, bot2: 0 }
            },
            avgTurns: 0
        };

        const bot1Name = this.getUniqueBotName(this.bot1.name || 'Unnamed Bot', 1);
        const bot2Name = this.getUniqueBotName(this.bot2.name || 'Unnamed Bot', 2);

        // Run 100 games
        for (let i = 0; i < 100; i++) {
            const result = await this.gameEngine.runFullGameNoGraphics();
            
            if (result.error) {
                this.statsContent.innerHTML = `<div class="loading-text" style="color: #d19a66;">Error in game ${i + 1}: ${result.error}</div>`;
                this.simulateBtn.disabled = false;
                return;
            }

            // Update statistics
            if (result.winner === 1) {
                stats.bot1Wins++;
                stats.reasons[result.reason] = stats.reasons[result.reason] || {};
                stats.reasons[result.reason].bot1 = (stats.reasons[result.reason].bot1 || 0) + 1;
            } else if (result.winner === 2) {
                stats.bot2Wins++;
                stats.reasons[result.reason] = stats.reasons[result.reason] || {};
                stats.reasons[result.reason].bot2 = (stats.reasons[result.reason].bot2 || 0) + 1;
            } else {
                stats.draws++;
            }

            stats.bot1TotalScore += result.player1Score || 0;
            stats.bot2TotalScore += result.player2Score || 0;
            stats.totalTurns += result.turnCount || 0;

            // Update progress
            if ((i + 1) % 10 === 0) {
                this.statsContent.innerHTML = `<div class="loading-text">Running simulation... ${i + 1}/100 games completed</div>`;
            }
        }

        stats.avgTurns = Math.round(stats.totalTurns / 100);

        // Display statistics
        this.displayStatistics(stats, bot1Name, bot2Name);
        this.simulateBtn.disabled = false;
    }

    /**
     * Display statistics in modal
     * @param {Object} stats - Statistics object
     * @param {string} bot1Name - Bot 1 name
     * @param {string} bot2Name - Bot 2 name
     */
    displayStatistics(stats, bot1Name, bot2Name) {
        const bot1WinRate = stats.bot1Wins;
        const bot2WinRate = stats.bot2Wins;
        const drawRate = stats.draws;

        let html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>${bot1Name}</h3>
                    <div class="stat-item">
                        <span class="label">Wins:</span>
                        <span class="value win">${stats.bot1Wins}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Losses:</span>
                        <span class="value loss">${stats.bot2Wins}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Draws:</span>
                        <span class="value draw">${stats.draws}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Win Rate:</span>
                        <span class="value win">${bot1WinRate}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Total Score:</span>
                        <span class="value">${stats.bot1TotalScore}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Avg Score:</span>
                        <span class="value">${(stats.bot1TotalScore / 100).toFixed(2)}</span>
                    </div>
                </div>
                <div class="stat-card">
                    <h3>${bot2Name}</h3>
                    <div class="stat-item">
                        <span class="label">Wins:</span>
                        <span class="value win">${stats.bot2Wins}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Losses:</span>
                        <span class="value loss">${stats.bot1Wins}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Draws:</span>
                        <span class="value draw">${stats.draws}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Win Rate:</span>
                        <span class="value win">${bot2WinRate}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Total Score:</span>
                        <span class="value">${stats.bot2TotalScore}</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Avg Score:</span>
                        <span class="value">${(stats.bot2TotalScore / 100).toFixed(2)}</span>
                    </div>
                </div>
            </div>
            <div class="win-rate-bar">
                <div class="win-rate-segment bot1" style="width: ${bot1WinRate}%">
                    ${bot1WinRate > 5 ? bot1WinRate + '%' : ''}
                </div>
                <div class="win-rate-segment draw" style="width: ${drawRate}%">
                    ${drawRate > 5 ? drawRate + '%' : ''}
                </div>
                <div class="win-rate-segment bot2" style="width: ${bot2WinRate}%">
                    ${bot2WinRate > 5 ? bot2WinRate + '%' : ''}
                </div>
            </div>
            <div class="stats-summary">
                <h3>Game Details</h3>
                <div class="stat-item">
                    <span class="label">Average Turns per Game:</span>
                    <span class="value">${stats.avgTurns}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Total Games:</span>
                    <span class="value">100</span>
                </div>
            </div>
            <div class="stats-summary" style="margin-top: 15px;">
                <h3>Win Reasons</h3>
                <div class="stat-item">
                    <span class="label">Elimination (${bot1Name}):</span>
                    <span class="value">${stats.reasons.elimination.bot1 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Elimination (${bot2Name}):</span>
                    <span class="value">${stats.reasons.elimination.bot2 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">No Diamonds (${bot1Name}):</span>
                    <span class="value">${stats.reasons.no_diamonds.bot1 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">No Diamonds (${bot2Name}):</span>
                    <span class="value">${stats.reasons.no_diamonds.bot2 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Max Turns (${bot1Name}):</span>
                    <span class="value">${stats.reasons.max_turns.bot1 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Max Turns (${bot2Name}):</span>
                    <span class="value">${stats.reasons.max_turns.bot2 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Timeout (${bot1Name}):</span>
                    <span class="value">${stats.reasons.timeout.bot1 || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="label">Timeout (${bot2Name}):</span>
                    <span class="value">${stats.reasons.timeout.bot2 || 0}</span>
                </div>
            </div>
        `;

        this.statsContent.innerHTML = html;
    }

    /**
     * Show statistics modal
     */
    showStatsModal() {
        this.statsModal.classList.add('show');
    }

    /**
     * Close statistics modal
     */
    closeStatsModal() {
        this.statsModal.classList.remove('show');
    }
}

