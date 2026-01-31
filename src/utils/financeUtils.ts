
import { Transaction, CategoryDef } from './types';

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  { id: 'salary', name: '월급', type: 'income', sourceNode: '월급', targetNode: '총 수입' },
  { id: 'other_income', name: '기타 수익', type: 'income', sourceNode: '기타 수익', targetNode: '총 수입' },
  { id: 'kbank', name: 'kbank적금', type: 'savings', sourceNode: '저축', targetNode: 'kbank적금' },
  { id: 'woori', name: '우리소원적금', type: 'savings', sourceNode: '저축', targetNode: '우리소원적금' },
  { id: 'housing', name: '청약저축', type: 'savings', sourceNode: '저축', targetNode: '청약저축' },
  { id: 'youth', name: '청년도약계좌', type: 'savings', sourceNode: '저축', targetNode: '청년도약계좌' },
  { id: 'samsung', name: '삼성증권', type: 'investment', sourceNode: '투자', targetNode: '삼성증권' },
  { id: 'shinhan', name: '신한투자증권', type: 'investment', sourceNode: '투자', targetNode: '신한투자증권' },
  { id: 'isa', name: 'isa', type: 'investment', sourceNode: '투자', targetNode: 'isa' },
  { id: 'coin', name: '코인', type: 'investment', sourceNode: '투자', targetNode: '코인' },
  { id: 'food', name: '식비', type: 'expenditure', sourceNode: '지출', targetNode: '식비' },
  { id: 'cafe', name: '카페', type: 'expenditure', sourceNode: '지출', targetNode: '카페' },
  { id: 'drum', name: '취미(악기)', type: 'expenditure', sourceNode: '지출', targetNode: '취미(악기)' },
  { id: 'tennis', name: '취미(운동)', type: 'expenditure', sourceNode: '지출', targetNode: '취미(운동)' },
  { id: 'transport', name: '교통비', type: 'expenditure', sourceNode: '지출', targetNode: '교통비' },
  { id: 'gas', name: '유류비', type: 'expenditure', sourceNode: '지출', targetNode: '유류비' },
  { id: 'car', name: '차량유지비', type: 'expenditure', sourceNode: '지출', targetNode: '차량유지비' },
  { id: 'tel', name: '통신비', type: 'expenditure', sourceNode: '지출', targetNode: '통신비' },
  { id: 'comm', name: '공과금', type: 'expenditure', sourceNode: '지출', targetNode: '공과금' },
  { id: 'home', name: '월세/대출이자', type: 'expenditure', sourceNode: '지출', targetNode: '월세/대출이자' },
  { id: 'shop', name: '쇼핑', type: 'expenditure', sourceNode: '지출', targetNode: '쇼핑' },
  { id: 'travel', name: '여행', type: 'expenditure', sourceNode: '지출', targetNode: '여행' },
  { id: 'culture', name: '문화생활', type: 'expenditure', sourceNode: '지출', targetNode: '문화생활' },
  { id: 'subscribe', name: '구독', type: 'expenditure', sourceNode: '지출', targetNode: '구독' },
];

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
  }).format(value);
};

export const calculateSankeyFromTransactions = (transactions: Transaction[], categories: CategoryDef[]) => {
  const nodes: { name: string; group: string }[] = [];
  const links: { source: number; target: number; value: number }[] = [];

  const addNode = (name: string, group: string) => {
    const index = nodes.findIndex((n) => n.name === name && n.group === group);
    if (index === -1) {
      nodes.push({ name, group });
      return nodes.length - 1;
    }
    return index;
  };

  const categorySums = transactions.reduce((acc, t) => {
    acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  let totalIncome = 0;
  let totalSavings = 0;
  let totalInvestment = 0;
  let totalExpenditure = 0;

  categories.forEach(cat => {
    const val = categorySums[cat.id] || 0;
    if (cat.type === 'income') {
      totalIncome += val;
      if (val > 0) {
        links.push({
          source: addNode(cat.name, 'income_source'),
          target: addNode('총 수입', 'total_income'),
          value: val
        });
      }
    } else {
      if (cat.type === 'savings') totalSavings += val;
      else if (cat.type === 'investment') totalInvestment += val;
      else if (cat.type === 'expenditure') totalExpenditure += val;
    }
  });

  const totalIncomeIdx = addNode('총 수입', 'total_income');
  const remainingForMisc = Math.max(0, totalIncome - (totalSavings + totalInvestment + totalExpenditure));
  const actualExpenditureTotal = totalExpenditure + remainingForMisc;

  if (totalSavings > 0) links.push({ source: totalIncomeIdx, target: addNode('저축', 'branch_savings'), value: totalSavings });
  if (totalInvestment > 0) links.push({ source: totalIncomeIdx, target: addNode('투자', 'branch_investment'), value: totalInvestment });
  if (actualExpenditureTotal > 0) links.push({ source: totalIncomeIdx, target: addNode('지출', 'branch_expenditure'), value: actualExpenditureTotal });

  categories.forEach(cat => {
    const val = categorySums[cat.id] || 0;
    if (val <= 0 || cat.type === 'income') return;
    const branchName = cat.type === 'savings' ? '저축' : cat.type === 'investment' ? '투자' : '지출';
    links.push({
      source: addNode(branchName, `branch_${cat.type}`),
      target: addNode(cat.name, `detail_${cat.type}`),
      value: val
    });
  });

  if (remainingForMisc > 0) {
    links.push({
      source: addNode('지출', 'branch_expenditure'),
      target: addNode('기타', 'detail_expenditure'),
      value: remainingForMisc
    });
  }

  return { nodes, links };
};

export const getTrendData = (allTransactions: Transaction[], type: 'yearly' | 'monthly' | 'weekly', year: number, month: number, categories: CategoryDef[]) => {
  const data: any[] = [];
  
  if (type === 'yearly') {
    for (let m = 1; m <= 12; m++) {
      const filtered = allTransactions.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === year && (d.getMonth() + 1) === m;
      });
      data.push({ name: `${m}월`, ...sumByType(filtered, categories) });
    }
  } else if (type === 'monthly') {
    const lastDay = new Date(year, month, 0).getDate();
    for (let d = 1; d <= lastDay; d++) {
      const filtered = allTransactions.filter(t => {
        const date = new Date(t.date);
        return date.getFullYear() === year && (date.getMonth() + 1) === month && date.getDate() === d;
      });
      data.push({ name: `${d}일`, ...sumByType(filtered, categories) });
    }
  } else if (type === 'weekly') {
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date();
      targetDate.setDate(today.getDate() - i);
      const filtered = allTransactions.filter(t => {
        const d = new Date(t.date);
        return d.toDateString() === targetDate.toDateString();
      });
      data.push({ name: days[targetDate.getDay()], ...sumByType(filtered, categories) });
    }
  }
  return data;
};

const sumByType = (txs: Transaction[], categories: CategoryDef[]) => {
  return txs.reduce((acc, t) => {
    const cat = categories.find(c => c.id === t.categoryId);
    if (!cat) return acc;
    if (cat.type === 'income') acc.income += t.amount;
    else if (cat.type === 'expenditure') acc.expense += t.amount;
    else if (cat.type === 'savings') acc.savings += t.amount;
    else if (cat.type === 'investment') acc.investment += t.amount;
    return acc;
  }, { income: 0, expense: 0, savings: 0, investment: 0 });
};
