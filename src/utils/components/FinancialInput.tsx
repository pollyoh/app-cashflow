
import React from 'react';
import { formatCurrency } from '../financeUtils';

interface FinancialInputProps {
  label: string;
  items: { id: string; target: string; value: number }[];
  onUpdate: (id: string, value: number) => void;
  isOther?: boolean;
}

const FinancialInput: React.FC<FinancialInputProps> = ({ label, items, onUpdate, isOther }) => {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-slate-800">{label}</h3>
        <span className="text-blue-600 font-semibold">{formatCurrency(total)}</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 ml-1">{item.target}</label>
            <div className="relative">
              <input
                type="number"
                value={item.value || ''}
                disabled={isOther && item.target === '기타'}
                onChange={(e) => onUpdate(item.id, Number(e.target.value))}
                placeholder="0"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
                  isOther && item.target === '기타' ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-white'
                }`}
              />
              <span className="absolute right-3 top-2 text-slate-400 text-sm">원</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FinancialInput;
