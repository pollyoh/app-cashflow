import { prisma } from '../../config/database.js';
import { AppError } from '../../shared/middleware/error-handler.js';
import { ErrorCodes } from '../../shared/types/index.js';
import { CategoryType } from '@prisma/client';

export interface CreateCategoryInput {
  name: string;
  type: CategoryType;
  sourceNode: string;
  targetNode: string;
}

export interface UpdateCategoryInput {
  name?: string;
  type?: CategoryType;
  sourceNode?: string;
  targetNode?: string;
}

export async function getCategories(userId: string) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getCategoryById(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
  });

  if (!category) {
    throw new AppError('Category not found', 404, ErrorCodes.NOT_FOUND);
  }

  return category;
}

export async function createCategory(userId: string, input: CreateCategoryInput) {
  // Check if category with same name exists for this user
  const existing = await prisma.category.findFirst({
    where: { userId, name: input.name },
  });

  if (existing) {
    throw new AppError('Category with this name already exists', 400, ErrorCodes.VALIDATION_ERROR);
  }

  return prisma.category.create({
    data: {
      userId,
      name: input.name,
      type: input.type,
      sourceNode: input.sourceNode,
      targetNode: input.targetNode,
    },
  });
}

export async function updateCategory(userId: string, categoryId: string, input: UpdateCategoryInput) {
  const category = await getCategoryById(userId, categoryId);

  // If renaming, check for duplicates
  if (input.name && input.name !== category.name) {
    const existing = await prisma.category.findFirst({
      where: { userId, name: input.name },
    });

    if (existing) {
      throw new AppError('Category with this name already exists', 400, ErrorCodes.VALIDATION_ERROR);
    }
  }

  return prisma.category.update({
    where: { id: categoryId },
    data: input,
  });
}

export async function deleteCategory(userId: string, categoryId: string) {
  await getCategoryById(userId, categoryId);

  // Check if category is used by any transactions
  const transactionCount = await prisma.transaction.count({
    where: { categoryId },
  });

  if (transactionCount > 0) {
    throw new AppError(
      `Cannot delete category: ${transactionCount} transactions use this category`,
      400,
      ErrorCodes.VALIDATION_ERROR
    );
  }

  await prisma.category.delete({
    where: { id: categoryId },
  });
}

// Initialize default categories for a new user
export async function initializeDefaultCategories(userId: string) {
  const defaultCategories: CreateCategoryInput[] = [
    { name: '월급', type: 'income', sourceNode: '월급', targetNode: '총 수입' },
    { name: '기타 수익', type: 'income', sourceNode: '기타 수익', targetNode: '총 수입' },
    { name: '적금', type: 'savings', sourceNode: '저축', targetNode: '적금' },
    { name: '청약저축', type: 'savings', sourceNode: '저축', targetNode: '청약저축' },
    { name: '주식', type: 'investment', sourceNode: '투자', targetNode: '주식' },
    { name: '코인', type: 'investment', sourceNode: '투자', targetNode: '코인' },
    { name: '식비', type: 'expenditure', sourceNode: '지출', targetNode: '식비' },
    { name: '교통비', type: 'expenditure', sourceNode: '지출', targetNode: '교통비' },
    { name: '통신비', type: 'expenditure', sourceNode: '지출', targetNode: '통신비' },
    { name: '쇼핑', type: 'expenditure', sourceNode: '지출', targetNode: '쇼핑' },
  ];

  await prisma.category.createMany({
    data: defaultCategories.map((cat) => ({
      userId,
      ...cat,
    })),
  });
}
