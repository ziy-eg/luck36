import { Router, Request, Response } from 'express';
import { pool } from '../index';
import gameService from '../services/game';

const router = Router();

/**
 * POST /api/game/play
 * Play a game round
 */
router.post('/play', async (req: Request, res: Response) => {
  try {
    const { selectedNumbers, wagerAmount, gameMode, paymentMethod } = req.body;
    const userId = req.headers['x-user-id'] as string;

    // Validate input
    if (!userId) {
      return res.status(400).json({
        code: 'MISSING_USER_ID',
        message: 'Missing x-user-id header'
      });
    }

    if (!selectedNumbers || !Array.isArray(selectedNumbers)) {
      return res.status(400).json({
        code: 'INVALID_NUMBERS',
        message: 'selectedNumbers must be an array'
      });
    }

    if (!wagerAmount || wagerAmount < 10) {
      return res.status(400).json({
        code: 'INVALID_WAGER',
        message: 'wagerAmount must be at least 10'
      });
    }

    // Get current user balance
    const userBalanceResult = await pool.query(
      'SELECT balance FROM user_balances WHERE user_id = $1',
      [userId]
    );

    if (userBalanceResult.rows.length === 0) {
      return res.status(404).json({
        code: 'USER_NOT_FOUND',
        message: 'User not found'
      });
    }

    const currentBalance = parseInt(userBalanceResult.rows[0].balance);

    // Check if user has enough balance
    if (currentBalance < wagerAmount) {
      return res.status(400).json({
        code: 'INSUFFICIENT_BALANCE',
        message: `Insufficient balance. Current: ${currentBalance}, Required: ${wagerAmount}`
      });
    }

    // Play the game
    const gameResult = await gameService.playGame({
      userId,
      selectedNumbers,
      wagerAmount,
      gameMode: gameMode || 'classic',
      paymentMethod: paymentMethod || 'tokens',
    });

    // Update balance in database (atomic transaction)
    const newBalance = currentBalance + gameResult.newBalance;

    const updateResult = await pool.query(
      `UPDATE user_balances
       SET balance = $1, updated_at = NOW()
       WHERE user_id = $2
       RETURNING balance`,
      [newBalance, userId]
    );

    // Record in token ledger
    await pool.query(
      `INSERT INTO token_ledger
       (user_id, transaction_type, amount, previous_balance, new_balance,
        reference_id, reference_type, metadata, tx_hash, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [
        userId,
        gameResult.result.toUpperCase(),
        gameResult.newBalance,
        currentBalance,
        newBalance,
        gameResult.roundId,
        'GAME_ROUND',
        JSON.stringify({
          selectedNumbers: gameResult.selectedNumbers,
          winningNumbers: gameResult.winningNumbers,
          matchedNumbers: gameResult.matchedNumbers,
          wager: gameResult.wagerAmount,
          payout: gameResult.payout,
          multiplier: gameResult.multiplier,
        }),
        gameResult.transactionHash,
      ]
    );

    // Return result with new balance
    return res.status(200).json({
      ...gameResult,
      newBalance: updateResult.rows[0].balance,
    });

  } catch (error: any) {
    console.error('Game error:', error);
    return res.status(500).json({
      code: 'GAME_ERROR',
      message: error.message || 'Game error occurred'
    });
  }
});

/**
 * GET /api/game/stats
 * Get user game statistics
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string;

    if (!userId) {
      return res.status(400).json({
        code: 'MISSING_USER_ID',
        message: 'Missing x-user-id header'
      });
    }

    // Get total games played
    const totalGamesResult = await pool.query(
      'SELECT COUNT(*) as total FROM game_rounds WHERE user_id = $1',
      [userId]
    );

    // Get wins/losses
    const resultsResult = await pool.query(
      `SELECT result, COUNT(*) as count FROM game_rounds
       WHERE user_id = $1
       GROUP BY result`,
      [userId]
    );

    // Calculate stats
    const results: any = {};
    resultsResult.rows.forEach(row => {
      results[row.result] = parseInt(row.count);
    });

    return res.status(200).json({
      totalGames: parseInt(totalGamesResult.rows[0].total),
      wins: results.win || 0,
      losses: results.loss || 0,
      ties: results.tie || 0,
      winRate: totalGamesResult.rows[0].total > 0
        ? ((results.win || 0) / totalGamesResult.rows[0].total * 100).toFixed(2) + '%'
        : '0%'
    });

  } catch (error: any) {
    console.error('Stats error:', error);
    return res.status(500).json({
      code: 'STATS_ERROR',
      message: error.message || 'Error fetching stats'
    });
  }
});

export default router;
