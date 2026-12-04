"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("../index");
const crypto_1 = require("crypto");
const router = (0, express_1.Router)();
/**
 * POST /api/init/test-user
 * Create a test user with initial LUCK tokens
 * DEVELOPMENT ONLY!
 */
router.post('/test-user', async (req, res) => {
    try {
        if (process.env.NODE_ENV === 'production') {
            return res.status(403).json({
                code: 'FORBIDDEN',
                message: 'Test endpoint not available in production'
            });
        }
        // Generate simple UUID-like ID
        const userId = (0, crypto_1.randomBytes)(16).toString('hex');
        const initialBalance = 10000; // 10,000 LUCK for testing
        // Create user
        await index_1.pool.query(`INSERT INTO users (id, email, date_of_birth, age_verified, preferred_locale, is_guest, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())`, [userId, `test-${Date.now()}@luck36.local`, '2000-01-01', true, 'en', false]);
        // Create user balance
        await index_1.pool.query(`INSERT INTO user_balances (user_id, balance, reserved_balance, updated_at)
       VALUES ($1, $2, $3, NOW())`, [userId, initialBalance, 0]);
        // Create draw pass balance
        const initialDrawPasses = 3; // 3 free draw passes for new users
        await index_1.pool.query(`INSERT INTO user_draw_passes (user_id, balance, updated_at)
       VALUES ($1, $2, NOW())`, [userId, initialDrawPasses]);
        return res.status(201).json({
            userId,
            initialBalance,
            initialDrawPasses,
            message: 'Test user created. Add header "x-user-id" in future requests'
        });
    }
    catch (error) {
        console.error('Init error:', error);
        return res.status(500).json({
            code: 'INIT_ERROR',
            message: error.message || 'Initialization error'
        });
    }
});
exports.default = router;
//# sourceMappingURL=init.js.map