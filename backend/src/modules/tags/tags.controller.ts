import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import * as tagsService from './tags.service.js';

export async function getTags(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tags = await tagsService.getTags(req.user!.userId);

    res.status(200).json({
      success: true,
      data: { tags },
    });
  } catch (error) {
    next(error);
  }
}

export async function getTagById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tag = await tagsService.getTagById(req.user!.userId, req.params.id);

    res.status(200).json({
      success: true,
      data: { tag },
    });
  } catch (error) {
    next(error);
  }
}

export async function createTag(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tag = await tagsService.createTag(req.user!.userId, req.body);

    res.status(201).json({
      success: true,
      data: { tag },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTag(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tag = await tagsService.updateTag(
      req.user!.userId,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: { tag },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTag(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await tagsService.deleteTag(req.user!.userId, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Tag deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
