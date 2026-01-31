import { prisma } from '../../config/database.js';
import { hashPassword, verifyPassword } from '../../shared/utils/password.js';
import { createAuditLog } from '../../shared/utils/audit.js';
import {
  createAuthenticationError,
  createNotFoundError,
} from '../../shared/middleware/error-handler.js';
import { UserPublic } from '../../shared/types/index.js';
import type { UpdateProfileInput, ChangePasswordInput } from './users.validation.js';

interface UserContext {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function getCurrentUser(userId: string): Promise<UserPublic> {
  const user = await prisma.user.findUnique({
    where: { id: userId, deletedAt: null },
  });

  if (!user) {
    throw createNotFoundError('User not found');
  }

  return sanitizeUser(user);
}

export async function updateProfile(
  input: UpdateProfileInput,
  context: UserContext
): Promise<UserPublic> {
  const user = await prisma.user.findUnique({
    where: { id: context.userId, deletedAt: null },
  });

  if (!user) {
    throw createNotFoundError('User not found');
  }

  const oldValues: Record<string, unknown> = {};
  const newValues: Record<string, unknown> = {};

  if (input.displayName !== undefined && input.displayName !== user.displayName) {
    oldValues.displayName = user.displayName;
    newValues.displayName = input.displayName;
  }
  if (input.avatarUrl !== undefined && input.avatarUrl !== user.avatarUrl) {
    oldValues.avatarUrl = user.avatarUrl;
    newValues.avatarUrl = input.avatarUrl;
  }
  if (input.locale !== undefined && input.locale !== user.locale) {
    oldValues.locale = user.locale;
    newValues.locale = input.locale;
  }
  if (input.timezone !== undefined && input.timezone !== user.timezone) {
    oldValues.timezone = user.timezone;
    newValues.timezone = input.timezone;
  }

  if (Object.keys(newValues).length === 0) {
    return sanitizeUser(user);
  }

  const updatedUser = await prisma.user.update({
    where: { id: context.userId },
    data: {
      displayName: input.displayName,
      avatarUrl: input.avatarUrl,
      locale: input.locale,
      timezone: input.timezone,
    },
  });

  await createAuditLog({
    userId: context.userId,
    action: 'user.profile_updated',
    entityType: 'user',
    entityId: context.userId,
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    oldValues,
    newValues,
  });

  return sanitizeUser(updatedUser);
}

export async function changePassword(
  input: ChangePasswordInput,
  context: UserContext
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: context.userId, deletedAt: null },
  });

  if (!user) {
    throw createNotFoundError('User not found');
  }

  const isValidPassword = await verifyPassword(input.currentPassword, user.passwordHash);

  if (!isValidPassword) {
    throw createAuthenticationError('Current password is incorrect');
  }

  const newPasswordHash = await hashPassword(input.newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: context.userId },
      data: { passwordHash: newPasswordHash },
    }),
    prisma.userSession.updateMany({
      where: { userId: context.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await createAuditLog({
    userId: context.userId,
    action: 'user.password_changed',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
  });
}

export async function deleteAccount(context: UserContext): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: context.userId, deletedAt: null },
  });

  if (!user) {
    throw createNotFoundError('User not found');
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: context.userId },
      data: {
        status: 'deleted',
        deletedAt: new Date(),
        email: `deleted_${context.userId}@deleted.local`,
      },
    }),
    prisma.userSession.updateMany({
      where: { userId: context.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);

  await createAuditLog({
    userId: context.userId,
    action: 'user.account_deleted',
    ipAddress: context.ipAddress,
    userAgent: context.userAgent,
    oldValues: { email: user.email, status: user.status },
    newValues: { status: 'deleted' },
  });
}

function sanitizeUser(user: {
  id: string;
  email: string;
  emailVerified: boolean;
  displayName: string | null;
  avatarUrl: string | null;
  locale: string;
  timezone: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  lastLoginAt: Date | null;
  passwordHash?: string;
  failedLoginAttempts?: number;
  lockedUntil?: Date | null;
  lastLoginIp?: string | null;
}): UserPublic {
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    locale: user.locale,
    timezone: user.timezone,
    status: user.status as 'active' | 'suspended' | 'deleted' | 'pending_verification',
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    deletedAt: user.deletedAt,
    lastLoginAt: user.lastLoginAt,
  };
}
