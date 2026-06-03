import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import * as Sentry from '@sentry/node';

import connectDB from './config/db.js';
import { connectRedis } from './utils/redis.js';
import logger from './utils/logger.js';
import { setupSwagger } from './docs/swagger.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import realTimeRoutes from './routes/realTimeRoutes.js';

dotenv.config();

const app = express();

// Initialize Sentry safely for v8+
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 1.0,
  });
}

// Connect Databases
connectDB();
connectRedis();

// Security Middleware
app.use(helmet());
app.use(cors());
app.use(express.json()); 

// Logging Middleware
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Rate Limiting
app.use('/api', apiLimiter);

// Setup Swagger UI
setupSwagger(app);

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/realtime', realTimeRoutes);

app.get('/', (req, res) => {
  res.send('API V2 is running...');
});

// Custom Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
