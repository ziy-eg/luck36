"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("../index");
const router = (0, express_1.Router)();
/**
 * GET /api/leaderboard/daily
 * Get today's daily leaderboard
 */
router.get('/daily', async (req, res) => {
    try {
        const result = await index_1.pool.query(`SELECT
        user_id,
        COALESCE(total_earned, 0) as earnings,
        COALESCE(games_played, 0) as games_played,
        ROW_NUMBER() OVER (ORDER BY total_earned DESC NULLS LAST) as rank
      FROM daily_earnings
      WHERE earnings_date = CURRENT_DATE
      ORDER BY total_earned DESC NULLS LAST
      LIMIT 100`);
        // Fetch user display names
        const usersResult = await index_1.pool.query(`SELECT id, email FROM users WHERE id = ANY($1)`, [result.rows.map((row) => row.user_id)]);
        const userMap = new Map(usersResult.rows.map((row) => [row.id, row.email]));
        const leaderboard = result.rows.map((row) => ({
            rank: row.rank,
            name: userMap.get(row.user_id) || `Player ${row.user_id.substring(0, 8)}`,
            earnings: row.earnings,
            games_played: row.games_played,
        }));
        return res.status(200).json({
            date: new Date().toISOString().split('T')[0],
            leaderboard,
        });
    }
    catch (error) {
        console.error('Leaderboard error:', error);
        return res.status(500).json({
            code: 'LEADERBOARD_ERROR',
            message: error.message || 'Failed to fetch leaderboard',
        });
    }
});
/**
 * POST /api/leaderboard/update-earnings
 * Update daily earnings (called after each game)
 */
router.post('/update-earnings', async (req, res) => {
    try {
        const { user_id, earnings, games_played } = req.body;
        if (!user_id || earnings === undefined) {
            return res.status(400).json({
                code: 'INVALID_INPUT',
                message: 'Missing user_id or earnings',
            });
        }
        const today = new Date().toISOString().split('T')[0];
        const result = await index_1.pool.query(`INSERT INTO daily_earnings (user_id, earnings_date, total_earned, games_played)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, earnings_date)
       DO UPDATE SET
         total_earned = daily_earnings.total_earned + $3,
         games_played = daily_earnings.games_played + COALESCE($4, 1),
         updated_at = CURRENT_TIMESTAMP
       RETURNING total_earned, games_played`, [user_id, today, earnings, games_played || 1]);
        return res.status(200).json({
            success: true,
            daily_total: result.rows[0].total_earned,
            games_played: result.rows[0].games_played,
        });
    }
    catch (error) {
        console.error('Update earnings error:', error);
        return res.status(500).json({
            code: 'UPDATE_ERROR',
            message: error.message || 'Failed to update earnings',
        });
    }
});
exports.default = router;
//# sourceMappingURL=leaderboard.js.map