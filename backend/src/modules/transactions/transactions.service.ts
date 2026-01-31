import { prisma } from '../../config/database.js';
import { AppError } from '../../shared/middleware/error-handler.js';
import { ErrorCodes } from '../../shared/types/index.js';

export interface CreateTransactionInput {
  categoryId: string;
  tagId?: string;
  date: string; // YYYY-MM-DD
  amount: number;
  note?: string;
}

export interface UpdateTransactionInput {
  categoryId?: string;
  tagId?: string | null;
  date?: string;
  amount?: number;
  note?: string | null;
}

export interface TransactionFilters {
  year?: number;
  month?: number;
  categoryId?: string;
  tagId?: string;
}

export async function getTransactions(userId: string, filters?: TransactionFilters) {
  const where: any = { userId };

  if (filters?.year && filters?.month) {
    const startDate = new Date(filters.year, filters.month - 1, 1);
    const endDate = new Date(filters.year, filters.month, 0);
    where.date = {
      gte: startDate,
      lte: endDate,
    };
  }

  if (filters?.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters?.tagId) {
    where.tagId = filters.tagId === 'null' ? null : filters.tagId;
  }

  return prisma.transaction.findMany({
    where,
    include: {
      category: true,
      tag: true,
    },
    orderBy: { date: 'desc' },
  });
}

export async function getTransactionById(userId: string, transactionId: string) {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, userId },
    include: {
      category: true,
      tag: true,
    },
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404, ErrorCodes.NOT_FOUND);
  }

  return transaction;
}

export async function createTransaction(userId: string, input: CreateTransactionInput) {
  // Verify category belongs to user
  const category = await prisma.category.findFirst({
    where: { id: input.categoryId, userId },
  });

  if (!category) {
    throw new AppError('Category not found', 400, ErrorCodes.VALIDATION_ERROR);
  }

  // Verify tag if provided
  if (input.tagId) {
    const tag = await prisma.tag.findFirst({
      where: { id: input.tagId, userId },
    });

    if (!tag) {
      throw new AppError('Tag not found', 400, ErrorCodes.VALIDATION_ERROR);
    }
  }

  return prisma.transaction.create({
    data: {
      userId,
      categoryId: input.categoryId,
      tagId: input.tagId,
      date: new Date(input.date),
      amount: input.amount,
      note: input.note,
    },
    include: {
      category: true,
      tag: true,
    },
  });
}

export async function updateTransaction(
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput
) {
  await getTransactionById(userId, transactionId);

  // Verify category if being updated
  if (input.categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: input.categoryId, userId },
    });

    if (!category) {
      throw new AppError('Category not found', 400, ErrorCodes.VALIDATION_ERROR);
    }
  }

  // Verify tag if being updated (and not null)
  if (input.tagId) {
    const tag = await prisma.tag.findFirst({
      where: { id: input.tagId, userId },
    });

    if (!tag) {
      throw new AppError('Tag not found', 400, ErrorCodes.VALIDATION_ERROR);
    }
  }

  const updateData: any = { ...input };
  if (input.date) {
    updateData.date = new Date(input.date);
  }
  if (input.tagId === null) {
    updateData.tagId = null;
  }

  return prisma.transaction.update({
    where: { id: transactionId },
    data: updateData,
    include: {
      category: true,
      tag: true,
    },
  });
}

export async function deleteTransaction(userId: string, transactionId: string) {
  await getTransactionById(userId, transactionId);

  await prisma.transaction.delete({
    where: { id: transactionId },
  });
}

export async function getTransactionStats(userId: string, year: number, month: number) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      category: true,
    },
  });

  const totals = {
    income: 0,
    expense: 0,
    savings: 0,
    investment: 0,
  };

  transactions.forEach((t) => {
    switch (t.category.type) {
      case 'income':
        totals.income += t.amount;
        break;
      case 'expenditure':
        totals.expense += t.amount;
        break;
      case 'savings':
        totals.savings += t.amount;
        break;
      case 'investment':
        totals.investment += t.amount;
        break;
    }
  });

  return {
    totals,
    transactionCount: transactions.length,
  };
}
