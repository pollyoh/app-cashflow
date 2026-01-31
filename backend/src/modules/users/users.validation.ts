import { z } from 'zod';

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(100, 'Display name must not exceed 100 characters')
    .optional(),
  avatarUrl: z
    .string()
    .url('Invalid URL format')
    .max(500, 'Avatar URL must not exceed 500 characters')
    .optional()
    .nullable(),
  locale: z
    .string()
    .regex(/^[a-z]{2}-[A-Z]{2}$/, 'Invalid locale format (e.g., ko-KR)')
    .optional(),
  timezone: z
    .string()
    .max(50, 'Timezone must not exceed 50 characters')
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(
      /[!@#$%^&*(),.?":{}|<>]/,
      'Password must contain at least one special character'
    ),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
