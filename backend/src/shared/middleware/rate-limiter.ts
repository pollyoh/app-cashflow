import rateLimit from 'express-rate-limit';
import { ApiResponse, ErrorCodes } from '../types/index.js';
import { authConfig } from '../../config/auth.js';

// Calculate retry time in minutes
const getRetryAfterMinutes = (windowMs: number): number => {
  return Math.ceil(windowMs / 60000);
};

export const generalRateLimiter = rateLimit({
  windowMs: authConfig.rateLimit.windowMs,
  max: authConfig.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    const retryAfterMinutes = getRetryAfterMinutes(authConfig.rateLimit.windowMs);
    const response: ApiResponse = {
      success: false,
      error: {
        code: ErrorCodes.RATE_LIMIT_EXCEEDED,
        message: 'Too many requests, please try again later',
        details: {
          retryAfterMinutes,
          retryAfterMs: authConfig.rateLimit.windowMs,
        },
      },
    };
    res.status(429).json(response);
  },
});

export const authRateLimiter = rateLimit({
  windowMs: authConfig.rateLimit.windowMs,
  max: authConfig.rateLimit.loginMaxAttempts,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (_req, res) => {
    const retryAfterMinutes = getRetryAfterMinutes(authConfig.rateLimit.windowMs);
    const response: ApiResponse = {
      success: false,
      error: {
        code: ErrorCodes.RATE_LIMIT_EXCEEDED,
        message: `Too many authentication attempts. Please try again in ${retryAfterMinutes} minutes.`,
        details: {
          retryAfterMinutes,
          retryAfterMs: authConfig.rateLimit.windowMs,
          maxAttempts: authConfig.rateLimit.loginMaxAttempts,
        },
      },
    };
    res.status(429).json(response);
  },
});

export const strictRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    const response: ApiResponse = {
      success: false,
      error: {
        code: ErrorCodes.RATE_LIMIT_EXCEEDED,
        message: 'Rate limit exceeded for sensitive operation',
      },
    };
    res.status(429).json(response);
  },
});
