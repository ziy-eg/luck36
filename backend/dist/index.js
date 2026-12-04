"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const pg_1 = require("pg");
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const port = process.env.PORT || 3000;
// Database connection pool
exports.pool = new pg_1.Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'luck36',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: (process.env.CORS_ORIGIN || 'http://localhost:19000').split(','),
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Import routes
const game_1 = __importDefault(require("./api/game"));
const init_1 = __importDefault(require("./api/init"));
const leaderboard_1 = __importDefault(require("./api/leaderboard"));
const challenges_1 = __importDefault(require("./api/challenges"));
// API Routes
app.use('/api/init', init_1.default);
app.use('/api/game', game_1.default);
app.use('/api/leaderboard', leaderboard_1.default);
app.use('/api/challenges', challenges_1.default);
app.use('/api/auth', (req, res) => {
    res.status(501).json({ message: 'Auth routes not implemented' });
});
app.use('/api/tokenomics', (req, res) => {
    res.status(501).json({ message: 'Tokenomics routes not implemented' });
});
app.use('/api/iap', (req, res) => {
    res.status(501).json({ message: 'IAP routes not implemented' });
});
app.use('/api/drawpass', (req, res) => {
    res.status(501).json({ message: 'Draw Pass routes not implemented' });
});
app.use('/api/user', (req, res) => {
    res.status(501).json({ message: 'User routes not implemented' });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        code: 'NOT_FOUND',
        message: `Endpoint not found: ${req.method} ${req.path}`,
    });
});
// Error handling middleware (must be last)
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        code: err.code || 'INTERNAL_ERROR',
        message: err.message || 'An internal error occurred',
        details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
});
// Start server
const server = app.listen(port, () => {
    console.log(`LUCK36 Backend running on http://localhost:${port}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        exports.pool.end(() => {
            console.log('Database pool closed');
            process.exit(0);
        });
    });
});
exports.default = app;
//# sourceMappingURL=index.js.map