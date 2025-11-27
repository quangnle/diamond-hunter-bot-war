/**
 * Random bot - moves randomly
 */
class RandomBot extends IBot {
    constructor() {
        super();
        this.name = "Random Bot";
    }

    getNextMove(boardState) {
        const myPos = boardState.myPosition;
        const moves = [
            { x: myPos.x, y: myPos.y - 1 }, // up
            { x: myPos.x, y: myPos.y + 1 }, // down
            { x: myPos.x - 1, y: myPos.y }, // left
            { x: myPos.x + 1, y: myPos.y }  // right
        ].filter(m => m.x >= 0 && m.x < 11 && m.y >= 0 && m.y < 11);

        if (moves.length === 0) {
            return myPos;
        }

        return moves[Math.floor(Math.random() * moves.length)];
    }
}

