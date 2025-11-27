/**
 * Handles loading and validation of bot files
 */
class BotLoader {
    /**
     * Load bot from a file
     * @param {File} file - JavaScript file containing bot class
     * @returns {Promise<IBot>} - Bot instance
     */
    static async loadBot(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const code = e.target.result;
                    const bot = this.createBotFromCode(code);
                    resolve(bot);
                } catch (error) {
                    reject(new Error(`Failed to load bot: ${error.message}`));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('Failed to read bot file'));
            };
            
            reader.readAsText(file);
        });
    }

    /**
     * Create bot instance from code string
     * @param {string} code - JavaScript code string
     * @returns {IBot} - Bot instance
     */
    static createBotFromCode(code) {
        // Create a safe execution context
        const context = {
            IBot: IBot,
            console: console,
            Math: Math,
            Array: Array,
            Object: Object,
            Number: Number,
            String: String,
            Boolean: Boolean,
            Date: Date,
            Set: Set,
            Map: Map
        };

        // Find class name that extends IBot
        const classMatch = code.match(/class\s+(\w+)\s+extends\s+IBot/);
        if (!classMatch) {
            throw new Error('No class extending IBot found. Bot must have: class YourBotName extends IBot');
        }

        const className = classMatch[1];

        // Execute bot code and return the class
        const func = new Function(...Object.keys(context), `
            ${code}
            return ${className};
        `);

        const BotClass = func(...Object.values(context));

        if (!BotClass) {
            throw new Error('Failed to extract bot class');
        }

        // Validate bot class
        if (!(BotClass.prototype instanceof IBot)) {
            throw new Error('Bot class must extend IBot');
        }

        // Check for required methods
        if (typeof BotClass.prototype.getNextMove !== 'function') {
            throw new Error('Bot must implement getNextMove method');
        }

        // Create instance
        const bot = new BotClass();
        
        if (!bot.name || bot.name === "Unnamed Bot") {
            console.warn('Bot does not have a custom name');
        }

        return bot;
    }
}

