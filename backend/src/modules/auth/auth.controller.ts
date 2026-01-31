import { Request, Response, NextFunction } from 'express';
import { ApiResponse, TokenPair, UserPublic } from '../../shared/types/index.js';
import { getClientIp, getUserAgent } from '../../shared/utils/audit.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from './auth.validation.js';
import * as authService from './auth.service.js';

interface AuthResponse {
  user: UserPublic;
  tokens: TokenPair;
}

export async function register(
  req: Request,
  res: Response<ApiResponse<AuthResponse>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    const result = await authService.registerUser(input, context);

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response<ApiResponse<AuthResponse>>,
  next: NextFunction
): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    const result = await authService.loginUser(input, context);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    await authService.logoutUser(refreshToken, context);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(
  req: Request,
  res: Response<ApiResponse<TokenPair>>,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    const tokens = await authService.refreshTokens(refreshToken, context);

    res.status(200).json({
      success: true,
      data: tokens,
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    await authService.requestPasswordReset(input, context);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const input = resetPasswordSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    await authService.resetPassword(input, context);

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(
  req: Request,
  res: Response<ApiResponse<UserPublic>>,
  next: NextFunction
): Promise<void> {
  try {
    const { token } = verifyEmailSchema.parse(req.body);
    const context = {
      ipAddress: getClientIp(req),
      userAgent: getUserAgent(req),
    };

    const user = await authService.verifyEmail(token, context);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}
