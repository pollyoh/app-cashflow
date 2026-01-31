import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import * as transactionsService from './transactions.service.js';

export async function getTransactions(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filters: transactionsService.TransactionFilters = {};

    if (req.query.year) {
      filters.year = parseInt(req.query.year as string, 10);
    }
    if (req.query.month) {
      filters.month = parseInt(req.query.month as string, 10);
    }
    if (req.query.categoryId) {
      filters.categoryId = req.query.categoryId as string;
    }
    if (req.query.tagId) {
      filters.tagId = req.query.tagId as string;
    }

    const transactions = await transactionsService.getTransactions(
      req.user!.userId,
      filters
    );

    res.status(200).json({
      success: true,
      data: { transactions },
    });
  } catch (error) {
    next(error);
  }
}

export async function getTransactionById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const transaction = await transactionsService.getTransactionById(
      req.user!.userId,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

export async function createTransaction(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const transaction = await transactionsService.createTransaction(
      req.user!.userId,
      req.body
    );

    res.status(201).json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTransaction(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const transaction = await transactionsService.updateTransaction(
      req.user!.userId,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      data: { transaction },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTransaction(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await transactionsService.deleteTransaction(req.user!.userId, req.params.id);

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function getTransactionStats(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const year = parseInt(req.query.year as string, 10) || new Date().getFullYear();
    const month = parseInt(req.query.month as string, 10) || new Date().getMonth() + 1;

    const stats = await transactionsService.getTransactionStats(
      req.user!.userId,
      year,
      month
    );

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}
