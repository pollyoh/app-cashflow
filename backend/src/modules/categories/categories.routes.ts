import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware.js';
import * as categoriesController from './categories.controller.js';
import { validateRequest } from '../../shared/middleware/validate-request.js';
import { createCategorySchema, updateCategorySchema } from './categories.validation.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', categoriesController.getCategories);
router.get('/:id', categoriesController.getCategoryById);
router.post('/', validateRequest(createCategorySchema), categoriesController.createCategory);
router.put('/:id', validateRequest(updateCategorySchema), categoriesController.updateCategory);
router.delete('/:id', categoriesController.deleteCategory);

export default router;
