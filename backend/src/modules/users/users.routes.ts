import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware.js';
import { strictRateLimiter } from '../../shared/middleware/rate-limiter.js';
import * as usersController from './users.controller.js';

const router = Router();

router.use(authenticate);

router.get('/me', usersController.getMe);

router.patch('/me', usersController.updateMe);

router.post('/me/change-password', strictRateLimiter, usersController.changePassword);

router.delete('/me', usersController.deleteMe);

export default router;
