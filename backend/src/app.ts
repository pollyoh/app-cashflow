import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { generalRateLimiter } from './shared/middleware/rate-limiter.js';
import { requestLogger } from './shared/middleware/request-logger.js';
import { errorHandler, notFoundHandler } from './shared/middleware/error-handler.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import categoriesRoutes from './modules/categories/categories.routes.js';
import tagsRoutes from './modules/tags/tags.routes.js';
import transactionsRoutes from './modules/transactions/transactions.routes.js';

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.use(requestLogger);

app.use(generalRateLimiter);

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
  });
});

app.use(`${config.API_PREFIX}/auth`, authRoutes);
app.use(`${config.API_PREFIX}/users`, usersRoutes);
app.use(`${config.API_PREFIX}/categories`, categoriesRoutes);
app.use(`${config.API_PREFIX}/tags`, tagsRoutes);
app.use(`${config.API_PREFIX}/transactions`, transactionsRoutes);

app.use(notFoundHandler);

app.use(errorHandler);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    const server = app.listen(config.PORT, () => {
      console.log(`Server running on port ${config.PORT}`);
      console.log(`Environment: ${config.NODE_ENV}`);
      console.log(`API prefix: ${config.API_PREFIX}`);
    });

    const gracefulShutdown = async (signal: string): Promise<void> => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        console.log('HTTP server closed');
        await disconnectDatabase();
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;
