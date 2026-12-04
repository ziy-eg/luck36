import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Pool } from 'pg';

// Load environment variables
dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

// Database connection pool
export const pool = new Pool({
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
app.use(helmet());
app.use(cors({
  origin: (process.env.CORS_ORIGIN || 'http://localhost:19000').split(','),
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Error handling middleware
app.use((err: any, req: Request, res: Response) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    code: err.code || 'INTERNAL_ERROR',
    message: err.message || 'An internal error occurred',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes (to be implemented)
app.use('/api/auth', (req: Request, res: Response) => {
  res.status(501).json({ message: 'Auth routes not implemented' });
});

app.use('/api/game', (req: Request, res: Response) => {
  res.status(501).json({ message: 'Game routes not implemented' });
});

app.use('/api/tokenomics', (req: Request, res: Response) => {
  res.status(501).json({ message: 'Tokenomics routes not implemented' });
});

app.use('/api/iap', (req: Request, res: Response) => {
  res.status(501).json({ message: 'IAP routes not implemented' });
});

app.use('/api/drawpass', (req: Request, res: Response) => {
  res.status(501).json({ message: 'Draw Pass routes not implemented' });
});

app.use('/api/user', (req: Request, res: Response) => {
  res.status(501).json({ message: 'User routes not implemented' });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    code: 'NOT_FOUND',
    message: `Endpoint not found: ${req.method} ${req.path}`,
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
    pool.end(() => {
      console.log('Database pool closed');
      process.exit(0);
    });
  });
});

export default app;
