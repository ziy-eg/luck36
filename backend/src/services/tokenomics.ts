import { Pool } from 'pg';

export class TokenomicsService {
  constructor(private pool: Pool) {}

  /**
   * Check if granting tokens would exceed the 360M supply cap
   * Returns the amount that can be safely granted (capped at available supply)
   */
  async getGrantableAmount(requestedAmount: number): Promise<{ grantable: number; available: boolean }> {
    try {
      const result = await this.pool.query(
        `SELECT
           treasury_total,
           circulating_supply,
           reward_pool,
           store_pool,
           burned_supply,
           (treasury_total - circulating_supply - burned_supply) as available_to_circulate
         FROM system_pools LIMIT 1`
      );

      if (result.rows.length === 0) {
        // Initialize if doesn't exist
        await this.pool.query(
          `INSERT INTO system_pools (treasury_total, circulating_supply, reward_pool, store_pool, burned_supply)
           VALUES (360000000, 0, 90000000, 180000000, 0)`
        );
        return { grantable: requestedAmount, available: true };
      }

      const pool = result.rows[0];
      const availableToCirculate = pool.available_to_circulate;

      if (requestedAmount <= availableToCirculate) {
        return { grantable: requestedAmount, available: true };
      } else {
        return { grantable: Math.max(0, availableToCirculate), available: false };
      }
    } catch (error) {
      console.error('Tokenomics check error:', error);
      // Fail safely - allow the grant but log the error
      return { grantable: requestedAmount, available: true };
    }
  }

  /**
   * Update circulating supply after granting tokens to a user
   */
  async updateCirculatingSupply(grantedAmount: number): Promise<void> {
    try {
      await this.pool.query(
        `UPDATE system_pools
         SET circulating_supply = circulating_supply + $1,
             last_updated = NOW()
         WHERE circulating_supply + $1 <= treasury_total`,
        [grantedAmount]
      );
    } catch (error) {
      console.error('Update circulating supply error:', error);
    }
  }

  /**
   * Get current tokenomics stats
   */
  async getStats(): Promise<{
    treasury_total: number;
    circulating_supply: number;
    reward_pool: number;
    store_pool: number;
    burned_supply: number;
    remaining: number;
  }> {
    const result = await this.pool.query(`SELECT * FROM system_pools LIMIT 1`);

    if (result.rows.length === 0) {
      return {
        treasury_total: 360000000,
        circulating_supply: 0,
        reward_pool: 90000000,
        store_pool: 180000000,
        burned_supply: 0,
        remaining: 90000000,
      };
    }

    const pool = result.rows[0];
    return {
      ...pool,
      remaining: pool.treasury_total - pool.circulating_supply - pool.burned_supply,
    };
  }
}

export default TokenomicsService;
