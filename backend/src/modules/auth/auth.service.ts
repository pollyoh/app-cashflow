import { User } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { authConfig } from '../../config/auth.js';
import { hashPassword, verifyPassword } from '../../shared/utils/password.js';
import {
  generateAccessToken,
  generateRefreshToken,
  generateSecureToken,
  hashToken,
  verifyToken,
  getRefreshTokenExpiry,
  RefreshTokenPayload,
} from '../../shared/utils/jwt.js';
import { createAuditLog, AuditAction } from '../../shared/utils/audit.js';
import {
  AppError,
  createAuthenticationError,
  createConflictError,
  createValidationError,
} from '../../shared/middleware/error-handler.js';
import { TokenPair, UserPublic, ErrorCodes } from '../../shared/types/index.js';
import type {
  RegisterInput,
  LoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from './auth.validation.js';
import { initializeDefaultCategories } from '../categories/categories.service.js';
import { initializeDefaultTags } from '../tags/tags.service.js';

interface AuthContext {
  ipAddress?: string;
  userAgent?: string;
}

export async function registerUser(
  input: RegisterInput,
  context: AuthContext
): Promise<{ user: UserPublic; tokens: TokenPair }> {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existingUser) {
    throw createConflictError('Email already registered');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      displayName: input.displayName,
      status: 'pending_verification',
    },
  });

  const verificationToken = generateSecureToken();
  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      email: user.email,
      tokenHash: hashToken(verificationToken),
      expiresAt: new Date(
        Date.now() + authConfig.emailVerification.tokenExpiresInHours * 60 * 60 * 1000
      ),
    },
  });

  const tokens = await createSession(user.id, user.email, context);

  // Initialize default categories and tags for new user
  await initializeDefaultCategories(user.id);
  await initializeDefaultTags(user.id);

  await createAuditLog({
    userId: user.id,
    action: 'user.registered',
    entityType: 'user',
    entityId: user.id,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    newValues: { email: user.email },
  });

  return {
    user: sanitizeUser(user),
    tokens,
  };
}

export async function loginUser(
  input: LoginInput,
  context: AuthContext
): Promise<{ user: UserPublic; tokens: TokenPair }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email, deletedAt: null },
  });

  if (!user) {
    throw createAuthenticationError('Invalid email or password');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await createAuditLog({
      userId: user.id,
      action: 'user.login_failed',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { reason: 'account_locked' },
    });
    throw new AppError(
      'Account is temporarily locked. Please try again later.',
      423,
      ErrorCodes.ACCOUNT_LOCKED
    );
  }

  const isValidPassword = await verifyPassword(input.password, user.passwordHash);

  if (!isValidPassword) {
    const newFailedAttempts = user.failedLoginAttempts + 1;
    const shouldLock = newFailedAttempts >= authConfig.lockout.maxAttempts;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: newFailedAttempts,
        lockedUntil: shouldLock
          ? new Date(Date.now() + authConfig.lockout.durationMinutes * 60 * 1000)
          : null,
      },
    });

    await createAuditLog({
      userId: user.id,
      action: shouldLock ? 'user.account_locked' : 'user.login_failed',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
      metadata: { failedAttempts: newFailedAttempts },
    });

    throw createAuthenticationError('Invalid email or password');
  }

  if (user.status === 'suspended') {
    throw new AppError('Account is suspended', 403, ErrorCodes.AUTHORIZATION_ERROR);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      lastLoginIp: context.ipAddress,
    },
  });

  const tokens = await createSession(user.id, user.email, context);

  await createAuditLog({
    userId: user.id,
    action: 'user.login',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return {
    user: sanitizeUser(user),
    tokens,
  };
}

export async function logoutUser(
  refreshToken: string,
  context: AuthContext
): Promise<void> {
  const tokenHash = hashToken(refreshToken);

  const session = await prisma.userSession.findUnique({
    where: { refreshTokenHash: tokenHash },
  });

  if (session) {
    await prisma.userSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    await createAuditLog({
      userId: session.userId,
      action: 'user.logout',
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }
}

export async function refreshTokens(
  refreshToken: string,
  context: AuthContext
): Promise<TokenPair> {
  const payload = verifyToken<RefreshTokenPayload>(refreshToken);

  if (!payload || payload.type !== 'refresh') {
    throw new AppError('Invalid refresh token', 401, ErrorCodes.INVALID_TOKEN);
  }

  const tokenHash = hashToken(refreshToken);
  const session = await prisma.userSession.findUnique({
    where: { refreshTokenHash: tokenHash },
  });

  if (!session || session.revokedAt || session.expiresAt < new Date()) {
    throw new AppError('Invalid or expired session', 401, ErrorCodes.TOKEN_EXPIRED);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId, deletedAt: null },
  });

  if (!user || user.status !== 'active') {
    throw createAuthenticationError('User not found or inactive');
  }

  await prisma.userSession.update({
    where: { id: session.id },
    data: { revokedAt: new Date() },
  });

  return createSession(user.id, user.email, context);
}

export async function requestPasswordReset(
  input: ForgotPasswordInput,
  context: AuthContext
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email: input.email, deletedAt: null },
  });

  if (!user) {
    return;
  }

  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null },
    data: { usedAt: new Date() },
  });

  const resetToken = generateSecureToken();
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(resetToken),
      expiresAt: new Date(
        Date.now() + authConfig.passwordReset.tokenExpiresInMinutes * 60 * 1000
      ),
    },
  });

  await createAuditLog({
    userId: user.id,
    action: 'user.password_reset_requested',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  console.log(`Password reset token for ${user.email}: ${resetToken}`);
}

export async function resetPassword(
  input: ResetPasswordInput,
  context: AuthContext
): Promise<void> {
  const tokenHash = hashToken(input.token);

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
    throw createValidationError('Invalid or expired reset token');
  }

  const passwordHash = await hashPassword(input.password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: {
        passwordHash,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
    prisma.userSession.updateMany({
      where: { userId: resetToken.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await createAuditLog({
    userId: resetToken.userId,
    action: 'user.password_reset_completed',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function verifyEmail(
  token: string,
  context: AuthContext
): Promise<UserPublic> {
  const tokenHash = hashToken(token);

  const verificationToken = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (
    !verificationToken ||
    verificationToken.verifiedAt ||
    verificationToken.expiresAt < new Date()
  ) {
    throw createValidationError('Invalid or expired verification token');
  }

  const user = await prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.update({
      where: { id: verificationToken.id },
      data: { verifiedAt: new Date() },
    });

    return tx.user.update({
      where: { id: verificationToken.userId },
      data: {
        emailVerified: true,
        status: 'active',
      },
    });
  });

  await createAuditLog({
    userId: user.id,
    action: 'user.email_verified',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });

  return sanitizeUser(user);
}

async function createSession(
  userId: string,
  email: string,
  context: AuthContext
): Promise<TokenPair> {
  const accessToken = generateAccessToken({ userId, email });
  const refreshToken = generateRefreshToken({ userId, sessionId: userId });

  await prisma.userSession.create({
    data: {
      userId,
      refreshTokenHash: hashToken(refreshToken),
      userAgent: context.userAgent,
      ipAddress: context.ipAddress,
      expiresAt: getRefreshTokenExpiry(),
    },
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: 15 * 60,
  };
}

function sanitizeUser(user: User): UserPublic {
  const { passwordHash, failedLoginAttempts, lockedUntil, lastLoginIp, ...publicUser } =
    user;
  return publicUser;
}
