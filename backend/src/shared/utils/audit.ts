import { prisma } from '../../config/database.js';
import { config } from '../../config/index.js';

export type AuditAction =
  | 'user.registered'
  | 'user.login'
  | 'user.logout'
  | 'user.login_failed'
  | 'user.password_changed'
  | 'user.password_reset_requested'
  | 'user.password_reset_completed'
  | 'user.email_verified'
  | 'user.profile_updated'
  | 'user.account_locked'
  | 'user.account_unlocked'
  | 'user.account_deleted'
  | 'user.account_suspended'
  | 'session.created'
  | 'session.revoked'
  | 'session.expired';

export interface AuditLogEntry {
  userId?: string;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  ipAddress?: string;
  userAgent?: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  if (!config.AUDIT_LOG_ENABLED) {
    return;
  }

  try {
    await prisma.auditLog.create({
      data: {
        userId: entry.userId,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        oldValues: entry.oldValues ?? undefined,
        newValues: entry.newValues ?? undefined,
        metadata: entry.metadata ?? undefined,
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}

export function getClientIp(req: {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}): string | undefined {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string') {
    return forwardedFor.split(',')[0].trim();
  }
  if (Array.isArray(forwardedFor)) {
    return forwardedFor[0];
  }
  return req.ip;
}

export function getUserAgent(req: {
  headers: Record<string, string | string[] | undefined>;
}): string | undefined {
  const userAgent = req.headers['user-agent'];
  if (typeof userAgent === 'string') {
    return userAgent.substring(0, 500);
  }
  return undefined;
}
