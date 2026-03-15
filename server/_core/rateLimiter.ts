import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request } from 'express';

/**
 * Rate limiting configuration for different API endpoints
 * Uses memory store for development, should use Redis for production
 */

// General API limiter - 100 requests per 15 minutes
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Слишком много запросов, попробуйте позже',
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skip: (req: Request) => {
    // Don't apply rate limit to public GET requests
    return req.method === 'GET' && !req.path.includes('/api/trpc');
  },
});

// Strict limiter for critical operations - 5 requests per 15 minutes
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Слишком много попыток, попробуйте позже',
});

// File upload limiter - 10 uploads per hour
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: 'Слишком много загрузок, попробуйте позже',
});

// Authentication limiter for brute force protection - 5 attempts per 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Слишком много попыток входа, попробуйте позже',
});

// Message limiter for spam protection - 10 messages per minute
export const messageLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: 'Слишком много сообщений, подождите',
  keyGenerator: (req: Request) => {
    // Use user ID if authenticated, otherwise use IP with IPv6 support
    return req.user?.id?.toString() || ipKeyGenerator(req) || 'unknown';
  },
});

// Create dispute limiter - 3 disputes per day
export const createDisputeLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 1 day
  max: 3,
  message: 'Слишком много споров, попробуйте позже',
  keyGenerator: (req: Request) => {
    return req.user?.id?.toString() || ipKeyGenerator(req) || 'unknown';
  },
});
