import { createHash } from 'crypto';

export interface GamePlayRequest {
  userId: string;
  selectedNumbers: number[];
  wagerAmount: number;
  gameMode: 'classic' | 'quick';
  paymentMethod: 'tokens' | 'drawpass';
}

export interface GamePlayResult {
  roundId: string;
  winningNumbers: number[];
  selectedNumbers: number[];
  matchedNumbers: number[];
  result: 'win' | 'loss' | 'tie';
  wagerAmount: number;
  payout: number;
  newBalance: number;
  multiplier: number;
  timestamp: number;
  transactionHash: string;
}

class GameService {
  /**
   * Cryptographically secure random number generation
   * Uses Node.js crypto module for fairness
   */
  private generateRandomNumbers(count: number, min: number = 1, max: number = 36): number[] {
    const crypto = require('crypto');
    const numbers: number[] = [];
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
   * - 1 match: 2x wager
   * - 2 matches: 5x wager
   * - 3 matches: 20x wager
   * - 4 matches: 100x wager
   * - 5 matches: 500x wager
   */
  private calculatePayout(matchedCount: number, wagerAmount: number): number {
    const multipliers: { [key: number]: number } = {
      1: 2,
      2: 5,
      3: 20,
      4: 100,
      5: 500,
    };

    return multipliers[matchedCount] ? multipliers[matchedCount] * wagerAmount : 0;
  }

  /**
   * Determine game result
   */
  private determineResult(matchedCount: number): 'win' | 'loss' | 'tie' {
    if (matchedCount === 0) return 'loss';
    if (matchedCount === 1) return 'tie'; // Break-even
    return 'win';
  }

  /**
   * Hash transaction for ledger (SHA-256)
   */
  private hashTransaction(data: any): string {
    return createHash('sha256')
      .update(JSON.stringify(data))
      .digest('hex');
  }

  /**
   * Main game play logic
   */
  async playGame(request: GamePlayRequest): Promise<GamePlayResult> {
    // Validation
    if (request.selectedNumbers.length < 1 || request.selectedNumbers.length > 5) {
      throw new Error('Must select 1-5 numbers');
    }

    if (request.wagerAmount < 10) {
      throw new Error('Minimum wager is 10 LUCK');
    }

    if (request.wagerAmount > 1000000) {
      throw new Error('Maximum wager is 1,000,000 LUCK');
    }

    // Generate winning numbers
    const winningCount = request.selectedNumbers.length;
    const winningNumbers = this.generateRandomNumbers(winningCount);

    // Calculate matches
    const matchedNumbers = request.selectedNumbers.filter(num =>
      winningNumbers.includes(num)
    );
    const matchedCount = matchedNumbers.length;

    // Calculate payout
    const payout = this.calculatePayout(matchedCount, request.wagerAmount);

    // Determine result
    const result = this.determineResult(matchedCount);

    // Calculate new balance (payout - wager for loss, payout for win, wager - wager for tie)
    let balanceChange = 0;
    if (result === 'loss') {
      balanceChange = -request.wagerAmount; // Lose the wager
    } else if (result === 'tie') {
      balanceChange = 0; // Break even (payout = wager)
    } else {
      balanceChange = payout - request.wagerAmount; // Win = payout - wager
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

export default new GameService();
