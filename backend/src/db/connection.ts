import { Pool, PoolClient, QueryResult } from 'pg';

export interface TransactionOptions {
  isolationLevel?: 'READ UNCOMMITTED' | 'READ COMMITTED' | 'REPEATABLE READ' | 'SERIALIZABLE';
  readOnly?: boolean;
}

class DatabaseConnection {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async query<T = any>(text: string, values?: any[]): Promise<QueryResult<any>> {
    return this.pool.query(text, values);
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>,
    options: TransactionOptions = { isolationLevel: 'SERIALIZABLE' }
  ): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      if (options.isolationLevel) {
        await client.query(`SET TRANSACTION ISOLATION LEVEL ${options.isolationLevel}`);
      }

      if (options.readOnly) {
        await client.query('SET TRANSACTION READ ONLY');
      }

      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

export default DatabaseConnection;
