import { Router, Request, Response } from 'express';
import { pool } from '../index';
import gameService from '../services/game';
import TokenomicsService from '../services/tokenomics';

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

    // Validate payment method
    if (paymentMethod && paymentMethod !== 'tokens' && paymentMethod !== 'passes' && paymentMethod !== 'drawpass') {
      return res.status(400).json({
        code: 'INVALID_PAYMENT_METHOD',
        message: 'Invalid payment method'
      });
    }

    // Validate wager based on payment method
    if (paymentMethod === 'tokens' || !paymentMethod) {
      if (!wagerAmount || wagerAmount < 10) {
        return res.status(400).json({
          code: 'INVALID_WAGER',
          message: 'Wager Amount must be at least 10'
        });
      }
    } else if (paymentMethod === 'passes' || paymentMethod === 'drawpass') {
      if (!wagerAmount || wagerAmount < 1) {
        return res.status(400).json({
          code: 'INVALID_WAGER',
          message: 'wagerAmount must be at least 1 for draw passes'
        });
      }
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

    // Check if user has enough balance (only for token payments)
    if (paymentMethod !== 'passes' && currentBalance < wagerAmount) {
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

    // Check supply cap before granting tokens
    const tokenomics = new TokenomicsService(pool);
    let grantedAmount = gameResult.newBalance;

    if (gameResult.newBalance > 0) {
      const { grantable, available } = await tokenomics.getGrantableAmount(gameResult.newBalance);
      grantedAmount = grantable;

      if (!available && grantable < gameResult.newBalance) {
        console.warn(`Supply cap reached. Requested: ${gameResult.newBalance}, Granted: ${grantable}`);
      }
    }

    // Update balance in database (atomic transaction)
    const newBalance = currentBalance + grantedAmount;

    const updateResult = await pool.query(
      `UPDATE user_balances
       SET balance = $1, updated_at = NOW()
       WHERE user_id = $2
       RETURNING balance`,
      [newBalance, userId]
    );

    // Update circulating supply if tokens were granted
    if (grantedAmount > 0) {
      await tokenomics.updateCirculatingSupply(grantedAmount);
    }

    // Deduct draw pass if payment method is passes
    if (paymentMethod === 'passes' || paymentMethod === 'drawpass') {
      await pool.query(
        `UPDATE user_draw_passes
         SET balance = balance - 1, updated_at = NOW()
         WHERE user_id = $1 AND balance > 0`,
        [userId]
      );
    }

    // Record in token ledger
    await pool.query(
      `INSERT INTO token_ledger
       (user_id, transaction_type, amount, previous_balance, new_balance,
        reference_id, reference_type, metadata, tx_hash, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [
        userId,
        gameResult.result.toUpperCase(),
        grantedAmount,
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
          cappedBySupply: grantedAmount < gameResult.newBalance ? true : false,
        }),
        gameResult.transactionHash,
      ]
    );

    // Update daily earnings for leaderboard
    const earnings = gameResult.newBalance > 0 ? gameResult.newBalance : 0;
    await pool.query(
      `INSERT INTO daily_earnings (user_id, earnings_date, total_earned, games_played)
       VALUES ($1, CURRENT_DATE, $2, 1)
       ON CONFLICT (user_id, earnings_date)
       DO UPDATE SET
         total_earned = daily_earnings.total_earned + $2,
         games_played = daily_earnings.games_played + 1,
         updated_at = CURRENT_TIMESTAMP`,
      [userId, earnings]
    );

    // Update daily challenge progress (non-critical, errors won't block gameplay)
    const today = new Date().toISOString().split('T')[0];

    try {
      const isWin = gameResult.result === 'win';
      const matchCount = gameResult.matchedNumbers?.length || 0;
      const usedDrawPass = paymentMethod === 'passes' || paymentMethod === 'drawpass';

      // Get challenge IDs
      const challengesResult = await pool.query('SELECT id, challenge_type FROM daily_challenges');
      const challenges: any = {};
      challengesResult.rows.forEach((row: any) => {
        challenges[row.challenge_type] = row.id;
      });

      // Track each challenge with separate safe queries

      // win_3_games - increment progress
      if (isWin && challenges['win_3_games']) {
        await pool.query(
          `INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           VALUES ($1, $2, $3, 1, FALSE, NULL)
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = user_challenge_progress.current_progress + 1,
                        completed = (user_challenge_progress.current_progress + 1) >= 3,
                        completed_at = CASE WHEN (user_challenge_progress.current_progress + 1) >= 3 THEN NOW() ELSE user_challenge_progress.completed_at END,
                        updated_at = NOW()`,
          [userId, challenges['win_3_games'], today]
        );
      }

      // earn_500k - add earnings
      if (earnings > 0 && challenges['earn_500k']) {
        await pool.query(
          `INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           VALUES ($1, $2, $3, $4, FALSE, NULL)
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = user_challenge_progress.current_progress + $4,
                        completed = (user_challenge_progress.current_progress + $4) >= 500000,
                        completed_at = CASE WHEN (user_challenge_progress.current_progress + $4) >= 500000 THEN NOW() ELSE user_challenge_progress.completed_at END,
                        updated_at = NOW()`,
          [userId, challenges['earn_500k'], today, earnings]
        );
      }

      // use_draw_passes - increment
      if (usedDrawPass && challenges['use_draw_passes']) {
        await pool.query(
          `INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           VALUES ($1, $2, $3, 1, FALSE, NULL)
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = user_challenge_progress.current_progress + 1,
                        completed = (user_challenge_progress.current_progress + 1) >= 3,
                        completed_at = CASE WHEN (user_challenge_progress.current_progress + 1) >= 3 THEN NOW() ELSE user_challenge_progress.completed_at END,
                        updated_at = NOW()`,
          [userId, challenges['use_draw_passes'], today]
        );
      }

      // match_4_numbers - instant completion
      if (matchCount >= 4 && challenges['match_4_numbers']) {
        await pool.query(
          `INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           VALUES ($1, $2, $3, 1, TRUE, NOW())
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET completed = TRUE, completed_at = NOW()`,
          [userId, challenges['match_4_numbers'], today]
        );
      }

      // play_10_games - increment
      if (challenges['play_10_games']) {
        await pool.query(
          `INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           VALUES ($1, $2, $3, 1, FALSE, NULL)
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = user_challenge_progress.current_progress + 1,
                        completed = (user_challenge_progress.current_progress + 1) >= 10,
                        completed_at = CASE WHEN (user_challenge_progress.current_progress + 1) >= 10 THEN NOW() ELSE user_challenge_progress.completed_at END,
                        updated_at = NOW()`,
          [userId, challenges['play_10_games'], today]
        );
      }
    } catch (challengeError: any) {
      console.error('Challenge tracking error (non-critical):', challengeError.message);
      // Silently continue - don't block gameplay
    }

    // Return result with final balance
    return res.status(200).json({
      ...gameResult,
      finalBalance: updateResult.rows[0].balance,
      newBalance: gameResult.newBalance, // Keep for reference (balance change)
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
