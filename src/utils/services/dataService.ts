// Data Service - Categories, Tags, Transactions

import { api } from './api';

// Types
export interface Category {
  id: string;
  userId: string;
  name: string;
  type: 'income' | 'expenditure' | 'savings' | 'investment';
  sourceNode: string;
  targetNode: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  categoryId: string;
  tagId: string | null;
  date: string;
  amount: number;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  tag?: Tag | null;
}

// Input types
export interface CreateCategoryInput {
  name: string;
  type: 'income' | 'expenditure' | 'savings' | 'investment';
  sourceNode: string;
  targetNode: string;
}

export interface UpdateCategoryInput {
  name?: string;
  type?: 'income' | 'expenditure' | 'savings' | 'investment';
  sourceNode?: string;
  targetNode?: string;
}

export interface CreateTagInput {
  name: string;
  color?: string;
}

export interface UpdateTagInput {
  name?: string;
  color?: string;
}

export interface CreateTransactionInput {
  categoryId: string;
  tagId?: string;
  date: string;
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

// Categories API
export const categoriesApi = {
  async getAll(): Promise<Category[]> {
    const response = await api.get<{ categories: Category[] }>('/categories');
    return response.categories;
  },

  async getById(id: string): Promise<Category> {
    const response = await api.get<{ category: Category }>(`/categories/${id}`);
    return response.category;
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const response = await api.post<{ category: Category }>('/categories', input);
    return response.category;
  },

  async update(id: string, input: UpdateCategoryInput): Promise<Category> {
    const response = await api.put<{ category: Category }>(`/categories/${id}`, input);
    return response.category;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};

// Tags API
export const tagsApi = {
  async getAll(): Promise<Tag[]> {
    const response = await api.get<{ tags: Tag[] }>('/tags');
    return response.tags;
  },

  async getById(id: string): Promise<Tag> {
    const response = await api.get<{ tag: Tag }>(`/tags/${id}`);
    return response.tag;
  },

  async create(input: CreateTagInput): Promise<Tag> {
    const response = await api.post<{ tag: Tag }>('/tags', input);
    return response.tag;
  },

  async update(id: string, input: UpdateTagInput): Promise<Tag> {
    const response = await api.put<{ tag: Tag }>(`/tags/${id}`, input);
    return response.tag;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/tags/${id}`);
  },
};

// Transactions API
export const transactionsApi = {
  async getAll(filters?: { year?: number; month?: number }): Promise<Transaction[]> {
    let endpoint = '/transactions';
    if (filters) {
      const params = new URLSearchParams();
      if (filters.year) params.append('year', filters.year.toString());
      if (filters.month) params.append('month', filters.month.toString());
      if (params.toString()) endpoint += `?${params.toString()}`;
    }
    const response = await api.get<{ transactions: Transaction[] }>(endpoint);
    return response.transactions;
  },

  async getById(id: string): Promise<Transaction> {
    const response = await api.get<{ transaction: Transaction }>(`/transactions/${id}`);
    return response.transaction;
  },

  async create(input: CreateTransactionInput): Promise<Transaction> {
    const response = await api.post<{ transaction: Transaction }>('/transactions', input);
    return response.transaction;
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    const response = await api.put<{ transaction: Transaction }>(`/transactions/${id}`, input);
    return response.transaction;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },

  async getStats(year: number, month: number): Promise<{
    totals: { income: number; expense: number; savings: number; investment: number };
    transactionCount: number;
  }> {
    return api.get(`/transactions/stats?year=${year}&month=${month}`);
  },
};
