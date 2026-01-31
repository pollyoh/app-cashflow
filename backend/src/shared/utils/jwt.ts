import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import crypto from 'crypto';
import { authConfig } from '../../config/auth.js';

export interface AccessTokenPayload {
  userId: string;
  email: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  type: 'refresh';
}

export type TokenPayload = AccessTokenPayload | RefreshTokenPayload;

export function generateAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  const tokenPayload: AccessTokenPayload = {
    ...payload,
    type: 'access',
  };

  const options: SignOptions = {
    expiresIn: authConfig.jwt.accessTokenExpiresIn,
    algorithm: 'HS256',
  };

  return jwt.sign(tokenPayload, authConfig.jwt.secret, options);
}

export function generateRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>): string {
  const tokenPayload: RefreshTokenPayload = {
    ...payload,
    type: 'refresh',
  };

  const options: SignOptions = {
    expiresIn: authConfig.jwt.refreshTokenExpiresIn,
    algorithm: 'HS256',
  };

  return jwt.sign(tokenPayload, authConfig.jwt.secret, options);
}

export function verifyToken<T extends TokenPayload>(token: string): T | null {
  try {
    const decoded = jwt.verify(token, authConfig.jwt.secret) as T & JwtPayload;
    return decoded;
  } catch {
    return null;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function parseExpiresIn(expiresIn: string): number {
  const units: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  const match = expiresIn.match(/^(\d+)([smhd])$/);
  if (!match) {
    throw new Error(`Invalid expiresIn format: ${expiresIn}`);
  }

  const [, value, unit] = match;
  return parseInt(value, 10) * units[unit];
}

export function getRefreshTokenExpiry(): Date {
  const ms = parseExpiresIn(authConfig.jwt.refreshTokenExpiresIn);
  return new Date(Date.now() + ms);
}
