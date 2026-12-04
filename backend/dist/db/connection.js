"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class DatabaseConnection {
    constructor(pool) {
        this.pool = pool;
    }
    async query(text, values) {
        return this.pool.query(text, values);
    }
    async getClient() {
        return this.pool.connect();
    }
    async transaction(callback, options = { isolationLevel: 'SERIALIZABLE' }) {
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
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async close() {
        await this.pool.end();
    }
}
exports.default = DatabaseConnection;
//# sourceMappingURL=connection.js.map