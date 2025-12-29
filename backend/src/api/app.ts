import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { apiRouter } from './routes/index.js';
import { loggingMiddleware } from './middleware/logging.js';

// Error type for error handler
interface AppError extends Error {
  status?: number;
  code?: string;
}

// Factory function to create Express app (useful for testing)
export function createApp() {
  const app = express();

  // Logging middleware (only in non-test environments)
  if (process.env.NODE_ENV !== 'test') {
    app.use(loggingMiddleware);
  }

  // CORS configuration
  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    })
  );

  // Parse JSON bodies
  app.use(express.json());

  // Parse cookies
  app.use(cookieParser());

  // Health check endpoint
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API routes
  app.use('/api/v1', apiRouter);

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: 'NotFound',
      message: 'The requested resource was not found',
    });
  });

  // Error handler
  app.use((err: AppError, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);

    const status = err.status || 500;
    const message = err.message || 'Internal server error';

    res.status(status).json({
      error: err.code || 'InternalError',
      message: process.env.NODE_ENV === 'production' ? 'An error occurred' : message,
    });
  });

  return app;
}

// Create default app instance for production use
const app = createApp();

export { app };
