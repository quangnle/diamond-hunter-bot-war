/**
 * Utility functions for deep cloning objects
 * Ensures bot functions cannot mutate game state
 */
class CloneUtils {
    /**
     * Deep clone an object using structuredClone if available,
     * otherwise fallback to JSON parse/stringify
     * @param {any} obj - Object to clone
     * @returns {any} - Deep cloned object
     */
    static deepClone(obj) {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }

        // Use structuredClone if available (modern browsers)
        if (typeof structuredClone !== 'undefined') {
            try {
                return structuredClone(obj);
            } catch (e) {
                // Fallback if structuredClone fails
            }
        }

        // Fallback: JSON parse/stringify (works for most game state objects)
        try {
            return JSON.parse(JSON.stringify(obj));
        } catch (e) {
            console.error('CloneUtils: Failed to clone object', e);
            // Last resort: shallow clone
            return { ...obj };
        }
    }

    /**
     * Clone board state specifically for bot input
     * @param {Object} boardState - Board state to clone
     * @returns {Object} - Cloned board state
     */
    static cloneBoardState(boardState) {
        const cloned = this.deepClone(boardState);
        
        // Ensure arrays are properly cloned
        if (cloned.diamondPositions) {
            cloned.diamondPositions = cloned.diamondPositions.map(pos => ({ ...pos }));
        }
        
        if (cloned.myPosition) {
            cloned.myPosition = { ...cloned.myPosition };
        }
        
        if (cloned.enemyPosition) {
            cloned.enemyPosition = { ...cloned.enemyPosition };
        }
        
        return cloned;
    }
}

