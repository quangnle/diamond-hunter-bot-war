# 💎 Diamond Hunter Bot War

A competitive bot battle game on an 11x11 grid with symmetric diamonds. Two bots compete to collect diamonds and eliminate their opponent.

## 🎮 How to Play

### Game Rules

- **Grid**: 11x11 square grid
- **Starting Positions**: 
  - Player 1 starts at (0, 0)
  - Player 2 starts at (10, 10)
- **Diamonds**: Randomly placed symmetrically around the center (5, 5)
- **Movement**: Each turn, a bot must move exactly 1 cell in one of 4 directions (up/down/left/right)
- **Scoring**: Stepping on a diamond cell gives +1 point
- **Elimination**: Stepping on the opponent's position eliminates them and wins the game
- **Game End Conditions**:
  1. All diamonds are collected → Player with higher score wins
  2. One player eliminates the other → Eliminator wins
  3. After 100 turns → Player with higher score wins (draw if equal)
  4. Bot timeout → If a bot takes more than 1 second to make a move, that bot loses immediately

### Playing the Game

1. Open `index.html` in your web browser
2. Load two bot files (.js) using the file inputs in the two columns
3. Click the **"Play"** button to start the battle
4. Watch the game unfold in real-time
5. View the results and use replay controls to review each move:
   - **Prev/Next**: Step through moves manually
   - **Play/Pause**: Auto-play replay
   - **Speed**: Adjust replay speed (1x to 10x)

### Game Display

- **Score Labels**: Show bot names and current scores
- **Turn Info**: Displays which bot's turn it is
- **Game Status**: Shows current game state or final result
- **Game Board**: Visual representation with:
  - Blue circle (1): Player 1
  - Red circle (2): Player 2
  - Gold diamonds: Collectible items
  - Orange highlight: Current player's position

## 🤖 How to Write a Bot

### Basic Structure

To create a bot, you need to:

1. Create a new JavaScript file
2. Extend the `IBot` class
3. Implement the `getNextMove(boardState)` method
4. Set a unique `name` for your bot

### Template

```javascript
class MyBot extends IBot {
    constructor() {
        super();
        this.name = "My Awesome Bot";
    }

    getNextMove(boardState) {
        // Your bot logic here
        // Must return {x, y} position
        
        const myPos = boardState.myPosition;
        
        // Example: move right
        return { x: myPos.x + 1, y: myPos.y };
    }
}
```

### Board State Object

The `boardState` parameter contains:

```javascript
{
    diamondPositions: Array<{x: number, y: number}>,  // All remaining diamonds
    myScore: number,                                    // Your current score
    enemyScore: number,                                 // Opponent's score
    myPosition: {x: number, y: number},                // Your current position
    enemyPosition: {x: number, y: number}               // Opponent's position
}
```

**Important**: The `boardState` is cloned before being passed to your bot, so you can safely modify it without affecting the game state.

### Move Validation

- **Valid moves**: Must be exactly 1 cell in one of 4 directions (up/down/left/right)
- **Grid bounds**: Position must be within 0-10 for both x and y
- **Invalid moves**: If your bot returns an invalid move, the system will automatically choose a random valid move

### Helper Functions

You can use standard JavaScript functions:
- `Math.abs()`, `Math.min()`, `Math.max()`, etc.
- `Array` methods: `map()`, `filter()`, `find()`, etc.
- Standard loops and conditionals

### Example Strategies

1. **Greedy**: Always move towards the nearest diamond
2. **Defensive**: Avoid the opponent when ahead in score
3. **Aggressive**: Try to eliminate the opponent when close
4. **Minimax**: Use game tree search to find optimal moves
5. **Hybrid**: Combine multiple strategies based on game state

### Tips

- **Distance calculation**: Use Manhattan distance: `Math.abs(x1 - x2) + Math.abs(y1 - y2)`
- **Valid moves**: Always check bounds: `x >= 0 && x < 11 && y >= 0 && y < 11`
- **Performance**: Keep calculations efficient - each move has a 1-second timeout limit. If your bot exceeds this limit, it will lose immediately
- **Timeout**: Bots that take longer than 1 second to calculate a move will automatically lose the game
- **Edge cases**: Handle situations with no diamonds, opponent nearby, etc.

## 📁 Project Structure

```
diamond-hunter-bot-war/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # Styling
├── js/
│   ├── game/              # Game engine
│   │   ├── GameEngine.js
│   │   ├── GameState.js
│   │   └── GameRules.js
│   ├── bot/               # Bot system
│   │   ├── IBot.js
│   │   ├── BotLoader.js
│   │   └── BotExecutor.js
│   ├── ui/                # UI components
│   │   ├── Renderer.js
│   │   ├── UIController.js
│   │   └── ReplayController.js
│   ├── utils/             # Utilities
│   │   ├── CloneUtils.js
│   │   └── ValidationUtils.js
│   └── main.js            # Entry point
└── bots/                  # Bot files
    ├── example-bot.js
    ├── random-bot.js
    └── minimax5-bot.js
```

## 🎯 Example Bots

- **ExampleBot**: Moves towards the nearest diamond using greedy strategy
- **RandomBot**: Makes random valid moves
- **MiniMax5**: Uses minimax algorithm with alpha-beta pruning (depth 5) for optimal play

## 🚀 Getting Started

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. Try loading the example bots from the `bots/` folder
4. Create your own bot by following the template above
5. Battle your bot against others and see who wins!

Happy bot battling! 🎮🤖
