import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, ApiResponse, UserPublic } from '../../shared/types/index.js';
import { getClientIp, getUserAgent } from '../../shared/utils/audit.js';
import { updateProfileSchema, changePasswordSchema } from './users.validation.js';
import * as usersService from './users.service.js';

export async function getMe(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<UserPublic>>,
  next: NextFunction
): Promise<void> {
  try {
    const user = await usersService.getCurrentUser(req.user!.userId);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMe(
  req: AuthenticatedRequest,
  res: Response<ApiResponse<UserPublic>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = updateProfileSchema.parse(req.body);
    const context = {
      userId: req.user!.userId,
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    const user = await usersService.updateProfile(input, context);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const input = changePasswordSchema.parse(req.body);
    const context = {
      userId: req.user!.userId,
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    await usersService.changePassword(input, context);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteMe(
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const context = {
      userId: req.user!.userId,
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    await usersService.deleteAccount(context);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}
