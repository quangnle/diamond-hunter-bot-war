/**
 * Main application entry point
 */
let gameEngine;
let renderer;
let replayController;
let uiController;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Create game engine
    gameEngine = new GameEngine();
    
    // Create renderer
    renderer = new Renderer('game-canvas');
    renderer.init();
    
    // Create replay controller
    replayController = new ReplayController(gameEngine, renderer);
    
    // Create UI controller
    uiController = new UIController(gameEngine, renderer, replayController);
    
    // Initialize game state
    gameEngine.initializeGame();
    renderer.updateGameState(gameEngine.gameState);
    uiController.updateUI(gameEngine.gameState);
    
    console.log('Diamond Hunter Bot War initialized!');
});

