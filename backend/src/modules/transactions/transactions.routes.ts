import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware.js';
import * as transactionsController from './transactions.controller.js';
import { validateRequest } from '../../shared/middleware/validate-request.js';
import { createTransactionSchema, updateTransactionSchema } from './transactions.validation.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', transactionsController.getTransactions);
router.get('/stats', transactionsController.getTransactionStats);
router.get('/:id', transactionsController.getTransactionById);
router.post('/', validateRequest(createTransactionSchema), transactionsController.createTransaction);
router.put('/:id', validateRequest(updateTransactionSchema), transactionsController.updateTransaction);
router.delete('/:id', transactionsController.deleteTransaction);

export default router;
