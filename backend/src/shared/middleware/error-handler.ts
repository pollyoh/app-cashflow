import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiResponse, ErrorCodes } from '../types/index.js';
import { config } from '../../config/index.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    details?: unknown,
    isOperational = true
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

export function createValidationError(message: string, details?: unknown): AppError {
  return new AppError(message, 400, ErrorCodes.VALIDATION_ERROR, details);
}

export function createAuthenticationError(message: string): AppError {
  return new AppError(message, 401, ErrorCodes.AUTHENTICATION_ERROR);
}

export function createAuthorizationError(message: string): AppError {
  return new AppError(message, 403, ErrorCodes.AUTHORIZATION_ERROR);
}

export function createNotFoundError(message: string): AppError {
  return new AppError(message, 404, ErrorCodes.NOT_FOUND);
}

export function createConflictError(message: string): AppError {
  return new AppError(message, 409, ErrorCodes.CONFLICT);
}

export function createRateLimitError(message: string): AppError {
  return new AppError(message, 429, ErrorCodes.RATE_LIMIT_EXCEEDED);
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ApiResponse>,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: ErrorCodes.VALIDATION_ERROR,
        message: 'Validation failed',
        details: err.errors.map((e) => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      },
    });
    return;
  }

  console.error('Unhandled error:', err);

  res.status(500).json({
    success: false,
    error: {
      code: ErrorCodes.INTERNAL_ERROR,
      message:
        config.NODE_ENV === 'production'
          ? 'An unexpected error occurred'
          : err.message,
    },
  });
}

export function notFoundHandler(_req: Request, res: Response<ApiResponse>): void {
  res.status(404).json({
    success: false,
    error: {
      code: ErrorCodes.NOT_FOUND,
      message: 'Resource not found',
    },
  });
}
