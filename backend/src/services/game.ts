import { createHash } from 'crypto';

export interface GamePlayRequest {
  userId: string;
  selectedNumbers: number[];
  wagerAmount: number;
  gameMode: 'classic' | 'quick';
  paymentMethod: 'tokens' | 'passes' | 'drawpass';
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
   * - 0 matches: 0x (loss)
   * - 1 match: 1x wager (break-even)
   * - 2 matches: 100x wager
   * - 3 matches: 400x wager
   * - 4 matches: 2000x wager
   * - 5 matches: 10000x wager
   * Draw passes get 2.5x bonus on top (up to 25000x for 5 matches)
   */
  private calculatePayout(matchedCount: number, wagerAmount: number, isDrawPass: boolean = false): number {
    const multipliers: { [key: number]: number } = {
      0: 0,
      1: 1,
      2: 100,
      3: 400,
      4: 2000,
      5: 10000,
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
  private determineResult(matchedCount: number): 'win' | 'loss' | 'tie' {
    if (matchedCount === 0) return 'loss';
    if (matchedCount === 1) return 'tie'; // Break-even (payout = wager)
    return 'win'; // 2+ matches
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
    const matchedNumbers = request.selectedNumbers.filter(num =>
      winningNumbers.includes(num)
    );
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
      } else {
        balanceChange = 0; // Loss or tie = no token change (pass already spent)
      }
    } else {
      // Token payment: standard logic
      if (result === 'loss') {
        balanceChange = -request.wagerAmount; // Lose the wager
      } else if (result === 'tie') {
        balanceChange = 0; // Break even (payout = wager)
      } else {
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

export default new GameService();
