// Authentication Service

import { api, setTokens, clearTokens, getRefreshToken } from './api';

export interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  displayName: string | null;
  avatarUrl: string | null;
  locale: string;
  timezone: string;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export const authService = {
  async login(input: LoginInput): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', input);
    setTokens(response.tokens.accessToken, response.tokens.refreshToken);
    return response;
  },

  async register(input: RegisterInput): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', input);
    setTokens(response.tokens.accessToken, response.tokens.refreshToken);
    return response;
  },

  async logout(): Promise<void> {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch (e) {
        // Ignore logout errors
      }
    }
    clearTokens();
  },

  async refreshTokens(): Promise<AuthResponse> {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await api.post<AuthResponse>('/auth/refresh', { refreshToken });
    setTokens(response.tokens.accessToken, response.tokens.refreshToken);
    return response;
  },

  async getCurrentUser(): Promise<{ user: User }> {
    return api.get<{ user: User }>('/users/me');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('sh_access_token');
  },
};
