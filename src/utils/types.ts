
export type CategoryType = 'income' | 'savings' | 'investment' | 'expenditure';

export interface TagDef {
  id: string;
  name: string;
  color: string; // Hex color string
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  categoryId: string;
  amount: number;
  tagId?: string;
  note?: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  type: CategoryType;
  sourceNode: string;
  targetNode: string;
}

export interface FinanceItem {
  id: string;
  source: string;
  target: string;
  value: number;
  type: 'flow' | 'allocation';
}

export interface TimeSeriesData {
  name: string;
  income: number;
  expense: number;
  savings: number;
  investment: number;
}
