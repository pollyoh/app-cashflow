import React from 'react';
import { Database, Trash2, Edit3, X, Save } from 'lucide-react';
import { Transaction, CategoryDef, TagDef } from '../types';

interface DataManagementScreenProps {
  // Transactions
  transactions: Transaction[];
  // Categories and Tags for display
  categories: CategoryDef[];
  tags: TagDef[];
  // Editing state
  editingTransactionId: string | null;
  editValues: Partial<Transaction>;
  setEditingTransactionId: React.Dispatch<React.SetStateAction<string | null>>;
  setEditValues: React.Dispatch<React.SetStateAction<Partial<Transaction>>>;
  // Actions
  removeTransaction: (id: string) => void;
  saveEditedTransaction: () => void;
}

const DataManagementScreen: React.FC<DataManagementScreenProps> = ({
  transactions,
  categories,
  tags,
  editingTransactionId,
  editValues,
  setEditingTransactionId,
  setEditValues,
  removeTransaction,
  saveEditedTransaction,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
          <Database className="text-indigo-600" /> 내 거래 내역 (총 {transactions.length}건)
        </h2>

        {transactions.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Database className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-bold">아직 거래 내역이 없습니다</p>
            <p className="text-sm mt-2">대시보드에서 새 내역을 추가해보세요</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[2rem] border border-slate-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 font-black text-[10px] text-slate-400 uppercase tracking-widest">
                  <th className="px-6 py-5">날짜</th>
                  <th className="px-6 py-5">카테고리</th>
                  <th className="px-6 py-5">태그</th>
                  <th className="px-6 py-5">적요</th>
                  <th className="px-6 py-5">금액</th>
                  <th className="px-6 py-5 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm font-medium">
                {transactions.slice().sort((a, b) => b.date.localeCompare(a.date)).map(t => {
                  const isEditing = editingTransactionId === t.id;
                  const cat = categories.find(c => c.id === (isEditing ? editValues.categoryId : t.categoryId));
                  const tag = tags.find(tg => tg.id === (isEditing ? editValues.tagId : t.tagId));
                  return (
                    <tr key={t.id} className={`${isEditing ? 'bg-indigo-50/50' : 'hover:bg-slate-50/50'} transition-colors group`}>
                      <td className="px-6 py-5">
                        {isEditing ? (
                          <input
                            type="date"
                            value={editValues.date ?? t.date}
                            onChange={e => setEditValues({ ...editValues, date: e.target.value })}
                            className="p-2 border rounded-xl"
                          />
                        ) : t.date}
                      </td>
                      <td className="px-6 py-5">
                        {isEditing ? (
                          <select
                            value={editValues.categoryId ?? t.categoryId}
                            onChange={e => setEditValues({ ...editValues, categoryId: e.target.value })}
                            className="p-2 border rounded-xl w-32"
                          >
                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        ) : <span className="font-bold">{cat?.name}</span>}
                      </td>
                      <td className="px-6 py-5">
                        {isEditing ? (
                          <select
                            value={editValues.tagId ?? 'no_tag'}
                            onChange={e => setEditValues({ ...editValues, tagId: e.target.value === 'no_tag' ? undefined : e.target.value })}
                            className="p-2 border rounded-xl w-32"
                          >
                            <option value="no_tag">미지정</option>
                            {tags.map(tag => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
                          </select>
                        ) : (tag ? (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }}></div>
                            {tag.name}
                          </div>
                        ) : '-')}
                      </td>
                      <td className="px-6 py-5">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editValues.note ?? t.note ?? ''}
                            onChange={e => setEditValues({ ...editValues, note: e.target.value })}
                            className="p-2 border rounded-xl w-full"
                          />
                        ) : <span className="text-slate-500 italic">{t.note || '-'}</span>}
                      </td>
                      <td className="px-6 py-5 font-black">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editValues.amount ?? t.amount}
                            onChange={e => setEditValues({ ...editValues, amount: Number(e.target.value) })}
                            className="p-2 border rounded-xl w-24"
                          />
                        ) : `${t.amount.toLocaleString()}원`}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          {isEditing ? (
                            <>
                              <button onClick={saveEditedTransaction} className="p-2.5 bg-indigo-600 text-white rounded-xl">
                                <Save className="w-5 h-5" />
                              </button>
                              <button onClick={() => setEditingTransactionId(null)} className="p-2.5 border rounded-xl">
                                <X className="w-5 h-5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => { setEditingTransactionId(t.id); setEditValues(t); }}
                                className="p-2.5 text-slate-300 hover:text-indigo-600 transition-all"
                              >
                                <Edit3 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => removeTransaction(t.id)}
                                className="p-2.5 text-slate-300 hover:text-rose-600 transition-all"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default DataManagementScreen;
