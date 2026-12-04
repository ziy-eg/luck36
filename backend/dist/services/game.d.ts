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
declare class GameService {
    /**
     * Cryptographically secure random number generation
     * Uses Node.js crypto module for fairness
     */
    private generateRandomNumbers;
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
    private calculatePayout;
    /**
     * Determine game result
     */
    private determineResult;
    /**
     * Hash transaction for ledger (SHA-256)
     */
    private hashTransaction;
    /**
     * Main game play logic
     */
    playGame(request: GamePlayRequest): Promise<GamePlayResult>;
}
declare const _default: GameService;
export default _default;
//# sourceMappingURL=game.d.ts.map