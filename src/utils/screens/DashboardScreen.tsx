import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { TrendingUp, Activity, Wallet, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import SankeyChart from '../components/SankeyChart';
import { Transaction, CategoryDef, TagDef } from '../types';
import { formatCurrency } from '../financeUtils';

interface DashboardScreenProps {
  // Date selection
  selectedYear: number;
  selectedMonth: number;
  setSelectedYear: React.Dispatch<React.SetStateAction<number>>;
  setSelectedMonth: React.Dispatch<React.SetStateAction<number>>;
  // Tags
  tags: TagDef[];
  selectedTagIds: string[];
  setSelectedTagIds: React.Dispatch<React.SetStateAction<string[]>>;
  // Totals
  totals: { income: number; expense: number; savings: number; investment: number };
  // Ratios
  ratios: { expense: number; savings: number; investment: number };
  // Sankey data
  sankeyData: { nodes: { name: string; group: string }[]; links: { source: number; target: number; value: number }[] };
  // Trend
  trendType: 'yearly' | 'monthly' | 'weekly';
  setTrendType: React.Dispatch<React.SetStateAction<'yearly' | 'monthly' | 'weekly'>>;
  trendData: any[];
  // New transaction form
  newDate: string;
  newCategory: string;
  newTag: string;
  newNote: string;
  newAmount: number;
  setNewDate: React.Dispatch<React.SetStateAction<string>>;
  setNewCategory: React.Dispatch<React.SetStateAction<string>>;
  setNewTag: React.Dispatch<React.SetStateAction<string>>;
  setNewNote: React.Dispatch<React.SetStateAction<string>>;
  setNewAmount: React.Dispatch<React.SetStateAction<number>>;
  // Categories for dropdown
  categories: CategoryDef[];
  // Actions
  addTransaction: () => void;
}

// Sub-components
const MetricCard: React.FC<{ label: string; value: number; color: string; icon: React.ReactNode; bgColor: string }> = ({ label, value, color, icon, bgColor }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-5 transition-all hover:shadow-md group">
    <div className={`p-4 rounded-2xl ${bgColor} transition-transform group-hover:scale-110`}>
      {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: `w-6 h-6 ${color}` }) : icon}
    </div>
    <div>
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className={`text-xl font-black tabular-nums ${color}`}>{value.toLocaleString()}원</p>
    </div>
  </div>
);

const RatioIndicator: React.FC<{ label: string; percent: number; color: string }> = ({ label, percent, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      <span className="text-sm font-black text-slate-700">{percent.toFixed(1)}%</span>
    </div>
    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${Math.min(100, percent)}%` }} />
    </div>
  </div>
);

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  selectedYear,
  selectedMonth,
  setSelectedYear,
  setSelectedMonth,
  tags,
  selectedTagIds,
  setSelectedTagIds,
  totals,
  ratios,
  sankeyData,
  trendType,
  setTrendType,
  trendData,
  newDate,
  newCategory,
  newTag,
  newNote,
  newAmount,
  setNewDate,
  setNewCategory,
  setNewTag,
  setNewNote,
  setNewAmount,
  categories,
  addTransaction,
}) => {
  const availableBalance = totals.income - (totals.expense + totals.savings + totals.investment);

  return (
    <>
      <div className="flex flex-col md:flex-row items-center justify-between bg-white p-5 rounded-3xl border border-slate-200 shadow-sm gap-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => selectedMonth === 1 ? (setSelectedYear(y => y - 1), setSelectedMonth(12)) : setSelectedMonth(m => m - 1)}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-black text-slate-800 min-w-[140px] text-center">{selectedYear}년 {selectedMonth}월</h2>
          <button
            onClick={() => selectedMonth === 12 ? (setSelectedYear(y => y + 1), setSelectedMonth(1)) : setSelectedMonth(m => m + 1)}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-400"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-2 rounded-2xl">
          {tags.map(tag => (
            <button
              key={tag.id}
              onClick={() => setSelectedTagIds(prev => prev.includes(tag.id) ? prev.filter(i => i !== tag.id) : [...prev, tag.id])}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${selectedTagIds.includes(tag.id) ? 'bg-white shadow-sm border-transparent' : 'bg-slate-100/50 text-slate-400 border-transparent'}`}
              style={selectedTagIds.includes(tag.id) ? { borderLeft: `4px solid ${tag.color}` } : {}}
            >
              {tag.name}
            </button>
          ))}
          <button
            onClick={() => setSelectedTagIds(prev => prev.includes('no_tag') ? prev.filter(i => i !== 'no_tag') : [...prev, 'no_tag'])}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${selectedTagIds.includes('no_tag') ? 'bg-white shadow-sm border-indigo-200 text-indigo-600' : 'bg-slate-100/50 text-slate-400 border-transparent'}`}
          >
            미지정
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard label="수입" value={totals.income} color="text-emerald-600" icon={<TrendingUp />} bgColor="bg-emerald-50" />
        <MetricCard label="지출" value={totals.expense} color="text-rose-600" icon={<Activity />} bgColor="bg-rose-50" />
        <MetricCard label="저축" value={totals.savings} color="text-blue-600" icon={<Wallet />} bgColor="bg-blue-50" />
        <MetricCard label="투자" value={totals.investment} color="text-indigo-600" icon={<TrendingUp />} bgColor="bg-indigo-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-gradient-to-br from-indigo-600 to-indigo-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[220px]">
            <div className="relative z-10 space-y-4">
              <h3 className="text-xs font-bold opacity-80 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div> 재정 요약
              </h3>
              <p className="text-lg font-medium opacity-90 leading-relaxed">
                이번 달은 <span className="font-black text-rose-300">{totals.expense.toLocaleString()}원</span> 지출
              </p>
              <p className="text-2xl font-black tracking-tight leading-tight">
                가용 잔고 <span className={`inline-block px-2 py-1 rounded-lg ${availableBalance < 0 ? 'bg-rose-500/30 text-rose-300' : 'bg-emerald-500/30 text-emerald-300'}`}>
                  {availableBalance.toLocaleString()}원
                </span>
              </p>
            </div>
            <div className="mt-8 relative z-10">
              <div className="flex justify-between text-[10px] font-black opacity-50 mb-1 uppercase tracking-tighter">
                <span>잔액 비율</span>
                <span>{totals.income > 0 ? ((availableBalance / totals.income) * 100).toFixed(1) : 0}%</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-1000"
                  style={{ width: `${Math.max(0, Math.min(100, totals.income > 0 ? (availableBalance / totals.income) * 100 : 0))}%` }}
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-black flex items-center gap-2"><Plus className="text-indigo-600 w-5 h-5" /> 새 내역 기록</h2>
            <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="form-input-custom w-full" />
            <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="form-input-custom w-full">
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={newTag} onChange={e => setNewTag(e.target.value)} className="form-input-custom !px-3">
                <option value="no_tag">태그 없음</option>
                {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input type="text" placeholder="적요" value={newNote} onChange={e => setNewNote(e.target.value)} className="form-input-custom !px-3" />
            </div>
            <div className="relative">
              <input type="number" value={newAmount || ''} onChange={e => setNewAmount(Number(e.target.value))} placeholder="금액" className="form-input-custom w-full pr-10" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">원</span>
            </div>
            <button onClick={addTransaction} className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 active:scale-95 transition-all">
              기록 저장
            </button>
          </section>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-6">
          <section className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex-1 flex flex-col">
            <h2 className="text-2xl font-black text-slate-800 mb-8 flex items-center justify-between">
              현금 흐름 분석
              <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{selectedMonth}월</span>
            </h2>
            <div className="flex-1 bg-slate-50/30 rounded-[2rem] border border-slate-100 flex items-center justify-center overflow-x-auto mb-6">
              <div className="min-w-[800px]">
                <SankeyChart data={sankeyData} width={800} height={400} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
              <RatioIndicator label="지출 비중" percent={ratios.expense} color="bg-rose-500" />
              <RatioIndicator label="저축 비중" percent={ratios.savings} color="bg-blue-500" />
              <RatioIndicator label="투자 비중" percent={ratios.investment} color="bg-indigo-500" />
            </div>
          </section>
        </div>
      </div>

      <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-10 gap-6">
          <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">지출 & 수입 트렌드</h2>
          <div className="flex bg-slate-100 p-1.5 rounded-2xl">
            {(['yearly', 'monthly', 'weekly'] as const).map(type => (
              <button
                key={type}
                onClick={() => setTrendType(type)}
                className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${trendType === type ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400'}`}
              >
                {type === 'yearly' ? '연간' : type === 'monthly' ? '월간' : '주간'}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[450px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} tickFormatter={(v) => `${(v/10000).toLocaleString()}만`} />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.1)', padding: '20px' }}
                formatter={(v: number) => [formatCurrency(v), '']}
              />
              <Legend iconType="circle" wrapperStyle={{ paddingTop: '40px', fontWeight: 800, fontSize: '13px' }} />
              <Bar dataKey="income" name="수입" fill="#10b981" radius={[12, 12, 0, 0]} barSize={24} />
              <Bar dataKey="expense" name="지출" fill="#f43f5e" radius={[12, 12, 0, 0]} barSize={24} />
              <Bar dataKey="savings" name="저축" fill="#3b82f6" radius={[12, 12, 0, 0]} barSize={24} />
              <Bar dataKey="investment" name="투자" fill="#6366f1" radius={[12, 12, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
};

export default DashboardScreen;
