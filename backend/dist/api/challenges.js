"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("../index");
const router = (0, express_1.Router)();
/**
 * GET /api/challenges/today
 * Get today's daily challenges and user's progress
 */
router.get('/today', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) {
            return res.status(401).json({ code: 'UNAUTHORIZED', message: 'User ID required' });
        }
        const today = new Date().toISOString().split('T')[0];
        // Get all challenges
        const challengesResult = await index_1.pool.query(`SELECT * FROM daily_challenges ORDER BY difficulty ASC, objective ASC`);
        const challenges = challengesResult.rows;
        // Get user progress for today
        const progressResult = await index_1.pool.query(`SELECT cp.challenge_id, cp.current_progress, cp.completed, cp.claimed
       FROM user_challenge_progress cp
       WHERE cp.user_id = $1 AND cp.progress_date = $2`, [userId, today]);
        const progressMap = {};
        progressResult.rows.forEach(row => {
            progressMap[row.challenge_id] = {
                current_progress: row.current_progress,
                completed: row.completed,
                claimed: row.claimed
            };
        });
        // Build response with challenge data and user progress
        const challengesWithProgress = challenges.map((challenge) => ({
            id: challenge.id,
            challenge_type: challenge.challenge_type,
            title: challenge.title,
            description: challenge.description,
            objective: challenge.objective,
            reward_tokens: challenge.reward_tokens,
            reward_passes: challenge.reward_passes,
            difficulty: challenge.difficulty,
            progress: progressMap[challenge.id] || {
                current_progress: 0,
                completed: false,
                claimed: false
            }
        }));
        return res.json(challengesWithProgress);
    }
    catch (error) {
        console.error('Get challenges error:', error);
        return res.status(500).json({ code: 'CHALLENGES_ERROR', message: error.message });
    }
});
/**
 * POST /api/challenges/update-progress
 * Update challenge progress after a game play
 */
router.post('/update-progress', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) {
            return res.status(401).json({ code: 'UNAUTHORIZED', message: 'User ID required' });
        }
        const { match_count, earned_tokens, used_draw_pass, games_played_count, is_win, consecutive_wins } = req.body;
        const today = new Date().toISOString().split('T')[0];
        const updatePromises = [];
        // Challenge 1: win_3_games - Track wins
        if (is_win) {
            updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           SELECT $1, id, $2, LEAST(COALESCE(cp.current_progress, 0) + 1, 3),
                  COALESCE(cp.current_progress, 0) + 1 >= 3, CASE WHEN COALESCE(cp.current_progress, 0) + 1 >= 3 THEN NOW() ELSE NULL END
           FROM daily_challenges WHERE challenge_type = 'win_3_games'
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = LEAST(user_challenge_progress.current_progress + 1, 3),
                        completed = LEAST(user_challenge_progress.current_progress + 1, 3) >= 3,
                        completed_at = CASE WHEN LEAST(user_challenge_progress.current_progress + 1, 3) >= 3 THEN NOW() ELSE completed_at END`, [userId, today]));
        }
        // Challenge 2: earn_500k - Track token earnings
        if (earned_tokens > 0) {
            updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           SELECT $1, id, $2, LEAST(COALESCE(cp.current_progress, 0) + $3, 500000),
                  COALESCE(cp.current_progress, 0) + $3 >= 500000, CASE WHEN COALESCE(cp.current_progress, 0) + $3 >= 500000 THEN NOW() ELSE NULL END
           FROM daily_challenges WHERE challenge_type = 'earn_500k'
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = LEAST(user_challenge_progress.current_progress + $3, 500000),
                        completed = user_challenge_progress.current_progress + $3 >= 500000,
                        completed_at = CASE WHEN user_challenge_progress.current_progress + $3 >= 500000 THEN NOW() ELSE completed_at END`, [userId, today, earned_tokens]));
        }
        // Challenge 3: use_draw_passes - Track draw pass usage
        if (used_draw_pass) {
            updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           SELECT $1, id, $2, LEAST(COALESCE(cp.current_progress, 0) + 1, 3),
                  COALESCE(cp.current_progress, 0) + 1 >= 3, CASE WHEN COALESCE(cp.current_progress, 0) + 1 >= 3 THEN NOW() ELSE NULL END
           FROM daily_challenges WHERE challenge_type = 'use_draw_passes'
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = LEAST(user_challenge_progress.current_progress + 1, 3),
                        completed = user_challenge_progress.current_progress + 1 >= 3,
                        completed_at = CASE WHEN user_challenge_progress.current_progress + 1 >= 3 THEN NOW() ELSE completed_at END`, [userId, today]));
        }
        // Challenge 4: match_4_numbers - Track 4+ matches
        if (match_count >= 4) {
            updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           SELECT $1, id, $2, 1, TRUE, NOW()
           FROM daily_challenges WHERE challenge_type = 'match_4_numbers'
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET completed = TRUE, completed_at = NOW()`, [userId, today]));
        }
        // Challenge 5: consecutive_wins - Track consecutive wins
        if (consecutive_wins >= 2) {
            updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
           SELECT $1, id, $2, $3, $3 >= 2, CASE WHEN $3 >= 2 THEN NOW() ELSE NULL END
           FROM daily_challenges WHERE challenge_type = 'consecutive_wins'
           ON CONFLICT (user_id, challenge_id, progress_date)
           DO UPDATE SET current_progress = GREATEST(user_challenge_progress.current_progress, $3),
                        completed = $3 >= 2,
                        completed_at = CASE WHEN $3 >= 2 THEN NOW() ELSE completed_at END`, [userId, today, consecutive_wins]));
        }
        // Challenge 6: play_10_games - Track games played
        updatePromises.push(index_1.pool.query(`INSERT INTO user_challenge_progress (user_id, challenge_id, progress_date, current_progress, completed, completed_at)
         SELECT $1, id, $2, LEAST(COALESCE(cp.current_progress, 0) + 1, 10),
                COALESCE(cp.current_progress, 0) + 1 >= 10, CASE WHEN COALESCE(cp.current_progress, 0) + 1 >= 10 THEN NOW() ELSE NULL END
         FROM daily_challenges WHERE challenge_type = 'play_10_games'
         ON CONFLICT (user_id, challenge_id, progress_date)
         DO UPDATE SET current_progress = LEAST(user_challenge_progress.current_progress + 1, 10),
                      completed = user_challenge_progress.current_progress + 1 >= 10,
                      completed_at = CASE WHEN user_challenge_progress.current_progress + 1 >= 10 THEN NOW() ELSE completed_at END`, [userId, today]));
        await Promise.all(updatePromises);
        return res.json({ message: 'Challenge progress updated' });
    }
    catch (error) {
        console.error('Update progress error:', error);
        return res.status(500).json({ code: 'UPDATE_ERROR', message: error.message });
    }
});
/**
 * POST /api/challenges/claim/:challengeId
 * Claim reward for completed challenge
 */
router.post('/claim/:challengeId', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) {
            return res.status(401).json({ code: 'UNAUTHORIZED', message: 'User ID required' });
        }
        const { challengeId } = req.params;
        const today = new Date().toISOString().split('T')[0];
        // Check if challenge is completed and not already claimed
        const checkResult = await index_1.pool.query(`SELECT cp.id, dc.reward_tokens, dc.reward_passes
       FROM user_challenge_progress cp
       JOIN daily_challenges dc ON cp.challenge_id = dc.id
       WHERE cp.user_id = $1 AND cp.challenge_id = $2 AND cp.progress_date = $3
         AND cp.completed = TRUE AND cp.claimed = FALSE`, [userId, challengeId, today]);
        if (checkResult.rows.length === 0) {
            return res.status(400).json({ code: 'NOT_CLAIMABLE', message: 'Challenge not completed or already claimed' });
        }
        const { reward_tokens, reward_passes } = checkResult.rows[0];
        // Award tokens if applicable
        if (reward_tokens > 0) {
            await index_1.pool.query(`UPDATE user_balances SET balance = balance + $1, updated_at = NOW()
         WHERE user_id = $2`, [reward_tokens, userId]);
        }
        // Award draw passes if applicable
        if (reward_passes > 0) {
            await index_1.pool.query(`UPDATE user_draw_passes SET balance = balance + $1, updated_at = NOW()
         WHERE user_id = $2`, [reward_passes, userId]);
        }
        // Mark as claimed
        await index_1.pool.query(`UPDATE user_challenge_progress SET claimed = TRUE, claimed_at = NOW()
       WHERE user_id = $1 AND challenge_id = $2 AND progress_date = $3`, [userId, challengeId, today]);
        return res.json({
            message: 'Reward claimed',
            reward_tokens,
            reward_passes
        });
    }
    catch (error) {
        console.error('Claim reward error:', error);
        return res.status(500).json({ code: 'CLAIM_ERROR', message: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=challenges.js.map