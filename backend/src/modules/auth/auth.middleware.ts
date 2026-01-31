import { Response, NextFunction } from 'express';
import { verifyToken, AccessTokenPayload } from '../../shared/utils/jwt.js';
import { AuthenticatedRequest, ErrorCodes } from '../../shared/types/index.js';
import { AppError } from '../../shared/middleware/error-handler.js';
import { prisma } from '../../config/database.js';

export async function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError(
        'Missing or invalid authorization header',
        401,
        ErrorCodes.AUTHENTICATION_ERROR
      );
    }

    const token = authHeader.slice(7);
    const payload = verifyToken<AccessTokenPayload>(token);

    if (!payload || payload.type !== 'access') {
      throw new AppError('Invalid access token', 401, ErrorCodes.INVALID_TOKEN);
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId, deletedAt: null },
      select: { id: true, email: true, status: true },
    });

    if (!user) {
      throw new AppError('User not found', 401, ErrorCodes.AUTHENTICATION_ERROR);
    }

    if (user.status !== 'active' && user.status !== 'pending_verification') {
      throw new AppError('Account is not active', 403, ErrorCodes.AUTHORIZATION_ERROR);
    }

    req.user = {
      userId: user.id,
      email: user.email,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireEmailVerified(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(
      new AppError('Authentication required', 401, ErrorCodes.AUTHENTICATION_ERROR)
    );
    return;
  }

  next();
}
