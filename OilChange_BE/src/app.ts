/**
 * Application entry point.
 * Sets up Express server, middleware stack, database connection, and route mounting.
 */
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/environment';
import { connectDatabase } from './config/database';
import { createApiRouter } from './routes';
import { errorHandler } from './middleware/errorHandler';

async function bootstrap(): Promise<void> {
  // Connect to MongoDB
  await connectDatabase();

  const app = express();

  // ── Global Middleware ─────────────────────────────────────────
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Request logging (skip in test environment)
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // ── Health Check ──────────────────────────────────────────────
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ── API Routes ────────────────────────────────────────────────
  app.use('/api', createApiRouter());

  // ── Global Error Handler (must be registered last) ────────────
  app.use(errorHandler);

  // ── Start Server ──────────────────────────────────────────────
  app.listen(env.port, () => {
    console.log(`[Server] Running on http://localhost:${env.port} in ${env.nodeEnv} mode`);
  });
}

bootstrap().catch((err) => {
  console.error('[Fatal] Failed to start application:', err);
  process.exit(1);
});
