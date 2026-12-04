import { Pool, PoolClient, QueryResult } from 'pg';
export interface TransactionOptions {
    isolationLevel?: 'READ UNCOMMITTED' | 'READ COMMITTED' | 'REPEATABLE READ' | 'SERIALIZABLE';
    readOnly?: boolean;
}
declare class DatabaseConnection {
    private pool;
    constructor(pool: Pool);
    query<T = any>(text: string, values?: any[]): Promise<QueryResult<any>>;
    getClient(): Promise<PoolClient>;
    transaction<T>(callback: (client: PoolClient) => Promise<T>, options?: TransactionOptions): Promise<T>;
    close(): Promise<void>;
}
export default DatabaseConnection;
//# sourceMappingURL=connection.d.ts.map