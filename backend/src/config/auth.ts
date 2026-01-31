import { config } from './index.js';

export const authConfig = {
  jwt: {
    secret: config.JWT_SECRET,
    accessTokenExpiresIn: config.JWT_ACCESS_TOKEN_EXPIRES_IN,
    refreshTokenExpiresIn: config.JWT_REFRESH_TOKEN_EXPIRES_IN,
  },
  bcrypt: {
    saltRounds: config.BCRYPT_SALT_ROUNDS,
  },
  rateLimit: {
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    maxRequests: config.RATE_LIMIT_MAX_REQUESTS,
    loginMaxAttempts: config.RATE_LIMIT_LOGIN_MAX_ATTEMPTS,
  },
  lockout: {
    maxAttempts: 5,
    durationMinutes: 30,
  },
  passwordReset: {
    tokenExpiresInMinutes: 60,
  },
  emailVerification: {
    tokenExpiresInHours: 24,
  },
} as const;

export type AuthConfig = typeof authConfig;
