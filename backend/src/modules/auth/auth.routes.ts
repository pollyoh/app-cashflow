import { Router } from 'express';
import { authRateLimiter, strictRateLimiter } from '../../shared/middleware/rate-limiter.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', authRateLimiter, authController.register);

router.post('/login', authRateLimiter, authController.login);

router.post('/logout', authController.logout);

router.post('/refresh', authController.refresh);

router.post('/forgot-password', strictRateLimiter, authController.forgotPassword);

router.post('/reset-password', strictRateLimiter, authController.resetPassword);

router.post('/verify-email', authController.verifyEmail);

export default router;
