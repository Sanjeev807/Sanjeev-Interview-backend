import { createClient } from 'redis';
import logger from './logger.js';

let redisClient;

const connectRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });

    redisClient.on('error', (err) => logger.error('Redis Client Error', err));
    
    await redisClient.connect();
    logger.info('Redis connected successfully');
  } catch (error) {
    logger.error('Redis connection failed (Continuing without cache):', error.message);
    // Graceful fallback if Redis isn't running
    redisClient = null;
  }
};

export const getCache = async (key) => {
  if (!redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    logger.error(`Cache get error for ${key}:`, err);
    return null;
  }
};

export const setCache = async (key, value, expirationSeconds = 3600) => {
  if (!redisClient) return;
  try {
    await redisClient.setEx(key, expirationSeconds, JSON.stringify(value));
  } catch (err) {
    logger.error(`Cache set error for ${key}:`, err);
  }
};

export { connectRedis, redisClient };
