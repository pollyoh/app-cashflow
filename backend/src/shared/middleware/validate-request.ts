import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from './error-handler.js';
import { ErrorCodes } from '../types/index.js';

export function validateRequest(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        }));

        next(
          new AppError(
            'Validation failed',
            400,
            ErrorCodes.VALIDATION_ERROR,
            details
          )
        );
      } else {
        next(error);
      }
    }
  };
}
