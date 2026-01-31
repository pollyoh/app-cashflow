import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware.js';
import * as tagsController from './tags.controller.js';
import { validateRequest } from '../../shared/middleware/validate-request.js';
import { createTagSchema, updateTagSchema } from './tags.validation.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', tagsController.getTags);
router.get('/:id', tagsController.getTagById);
router.post('/', validateRequest(createTagSchema), tagsController.createTag);
router.put('/:id', validateRequest(updateTagSchema), tagsController.updateTag);
router.delete('/:id', tagsController.deleteTag);

export default router;
