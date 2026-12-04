import { Router, Request, Response } from 'express';
import { pool } from '../index';
import TokenomicsService from '../services/tokenomics';

const router = Router();

/**
 * GET /api/tokenomics/stats
 * Get current tokenomics stats (supply cap, circulating supply, etc.)
 */
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const tokenomics = new TokenomicsService(pool);
    const stats = await tokenomics.getStats();

    return res.json({
      max_supply: stats.treasury_total,
      circulating_supply: stats.circulating_supply,
      reward_pool: stats.reward_pool,
      store_pool: stats.store_pool,
      burned_supply: stats.burned_supply,
      remaining: stats.remaining,
      circulating_percentage: ((stats.circulating_supply / stats.treasury_total) * 100).toFixed(2),
    });
  } catch (error: any) {
    console.error('Tokenomics stats error:', error);
    return res.status(500).json({ code: 'TOKENOMICS_ERROR', message: error.message });
  }
});

export default router;
