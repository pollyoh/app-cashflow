import { prisma } from '../../config/database.js';
import { AppError } from '../../shared/middleware/error-handler.js';
import { ErrorCodes } from '../../shared/types/index.js';

export interface CreateTagInput {
  name: string;
  color?: string;
}

export interface UpdateTagInput {
  name?: string;
  color?: string;
}

export async function getTags(userId: string) {
  return prisma.tag.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getTagById(userId: string, tagId: string) {
  const tag = await prisma.tag.findFirst({
    where: { id: tagId, userId },
  });

  if (!tag) {
    throw new AppError('Tag not found', 404, ErrorCodes.NOT_FOUND);
  }

  return tag;
}

export async function createTag(userId: string, input: CreateTagInput) {
  // Check if tag with same name exists for this user
  const existing = await prisma.tag.findFirst({
    where: { userId, name: input.name },
  });

  if (existing) {
    throw new AppError('Tag with this name already exists', 400, ErrorCodes.VALIDATION_ERROR);
  }

  return prisma.tag.create({
    data: {
      userId,
      name: input.name,
      color: input.color || '#cbd5e1',
    },
  });
}

export async function updateTag(userId: string, tagId: string, input: UpdateTagInput) {
  const tag = await getTagById(userId, tagId);

  // If renaming, check for duplicates
  if (input.name && input.name !== tag.name) {
    const existing = await prisma.tag.findFirst({
      where: { userId, name: input.name },
    });

    if (existing) {
      throw new AppError('Tag with this name already exists', 400, ErrorCodes.VALIDATION_ERROR);
    }
  }

  return prisma.tag.update({
    where: { id: tagId },
    data: input,
  });
}

export async function deleteTag(userId: string, tagId: string) {
  await getTagById(userId, tagId);

  // Tags can be deleted - transactions will have tagId set to null
  await prisma.tag.delete({
    where: { id: tagId },
  });
}

// Initialize default tags for a new user
export async function initializeDefaultTags(userId: string) {
  const defaultTags: CreateTagInput[] = [
    { name: '기본1', color: '#fbbf24' },
    { name: '기본2', color: '#60a5fa' },
  ];

  await prisma.tag.createMany({
    data: defaultTags.map((tag) => ({
      userId,
      ...tag,
    })),
  });
}
