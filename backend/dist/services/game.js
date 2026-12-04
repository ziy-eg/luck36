"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const crypto_1 = require("crypto");
class GameService {
    /**
     * Cryptographically secure random number generation
     * Uses Node.js crypto module for fairness
     */
    generateRandomNumbers(count, min = 1, max = 36) {
        const crypto = require('crypto');
        const numbers = [];
        const range = max - min + 1;
        while (numbers.length < count) {
            const randomValue = crypto.randomInt(0, range);
            const number = min + randomValue;
            if (!numbers.includes(number)) {
                numbers.push(number);
            }
        }
        return numbers.sort((a, b) => a - b);
    }
    /**
     * Calculate payout based on matches
     * Classic 36 odds:
     * - 1 match: 100x wager
     * - 2 matches: 250x wager
     * - 3 matches: 1000x wager
     * - 4 matches: 5000x wager
     * - 5 matches: 25000x wager
     * Draw passes get 2.5x bonus on top (up to 62500x for 5 matches)
     */
    calculatePayout(matchedCount, wagerAmount, isDrawPass = false) {
        const multipliers = {
            1: 100,
            2: 250,
            3: 1000,
            4: 5000,
            5: 25000,
        };
        let basePayout = multipliers[matchedCount] ? multipliers[matchedCount] * wagerAmount : 0;
        // Draw pass bonus: 2.5x multiplier for extra rewards
        if (isDrawPass && basePayout > 0) {
            basePayout = Math.floor(basePayout * 2.5);
        }
        return basePayout;
    }
    /**
     * Determine game result
     */
    determineResult(matchedCount) {
        if (matchedCount === 0)
            return 'loss';
        if (matchedCount === 1)
            return 'tie'; // Break-even
        return 'win';
    }
    /**
     * Hash transaction for ledger (SHA-256)
     */
    hashTransaction(data) {
        return (0, crypto_1.createHash)('sha256')
            .update(JSON.stringify(data))
            .digest('hex');
    }
    /**
     * Main game play logic
     */
    async playGame(request) {
        // Validation
        if (request.selectedNumbers.length < 1 || request.selectedNumbers.length > 5) {
            throw new Error('Must select 1-5 numbers');
        }
        // Only validate wager amount for token payments
        if (request.paymentMethod !== 'passes' && request.paymentMethod !== 'drawpass') {
            if (request.wagerAmount < 10) {
                throw new Error('Minimum wager is 10 LUCK');
            }
            if (request.wagerAmount > 1000000) {
                throw new Error('Maximum wager is 1,000,000 LUCK');
            }
        }
        // Generate winning numbers
        const winningCount = request.selectedNumbers.length;
        const winningNumbers = this.generateRandomNumbers(winningCount);
        // Calculate matches
        const matchedNumbers = request.selectedNumbers.filter(num => winningNumbers.includes(num));
        const matchedCount = matchedNumbers.length;
        // Calculate payout (with bonus for draw passes)
        const isDrawPass = request.paymentMethod === 'passes' || request.paymentMethod === 'drawpass';
        const payout = this.calculatePayout(matchedCount, request.wagerAmount, isDrawPass);
        // Determine result
        const result = this.determineResult(matchedCount);
        // Calculate new balance based on payment method and result
        let balanceChange = 0;
        if (request.paymentMethod === 'passes' || request.paymentMethod === 'drawpass') {
            // Draw pass payment: only credit payout on win, no deduction on loss
            if (result === 'win') {
                balanceChange = payout; // Win = payout in LUCK tokens
            }
            else {
                balanceChange = 0; // Loss or tie = no token change (pass already spent)
            }
        }
        else {
            // Token payment: standard logic
            if (result === 'loss') {
                balanceChange = -request.wagerAmount; // Lose the wager
            }
            else if (result === 'tie') {
                balanceChange = 0; // Break even (payout = wager)
            }
            else {
                balanceChange = payout - request.wagerAmount; // Win = payout - wager
            }
        }
        // Create round ID
        const roundId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        // Create transaction hash
        const transactionData = {
            roundId,
            userId: request.userId,
            selectedNumbers: request.selectedNumbers,
            winningNumbers,
            matchedNumbers,
            wagerAmount: request.wagerAmount,
            payout,
            result,
            timestamp: Date.now(),
        };
        const transactionHash = this.hashTransaction(transactionData);
        // Calculate multiplier for display
        const multiplier = matchedCount > 0 ? (payout / request.wagerAmount) : 0;
        return {
            roundId,
            winningNumbers,
            selectedNumbers: request.selectedNumbers,
            matchedNumbers,
            result,
            wagerAmount: request.wagerAmount,
            payout,
            newBalance: balanceChange, // Client will add this to current balance
            multiplier,
            timestamp: Date.now(),
            transactionHash,
        };
    }
}
exports.default = new GameService();
//# sourceMappingURL=game.js.map