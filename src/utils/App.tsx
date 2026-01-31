import React, { useState, useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Wallet, Settings, X, Edit3, Trash2, LayoutDashboard, Database, Tags, Layers, LogOut } from 'lucide-react';
import { Transaction, CategoryDef, CategoryType, TagDef } from './types';
import { DEFAULT_CATEGORIES, calculateSankeyFromTransactions, getTrendData } from './financeUtils';
import DashboardScreen from './screens/DashboardScreen';
import DataManagementScreen from './screens/DataManagementScreen';
import LoginScreen from './screens/LoginScreen';

// Storage keys
const STORAGE_KEY_USERS = 'flp_users';
const STORAGE_KEY_CURRENT_USER = 'flp_current_user';

// User interface
interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

// Simple hash function for passwords (in production, use bcrypt on backend)
const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
};

const DEFAULT_TAGS: TagDef[] = [
  { id: 'tag_default1', name: '기본1', color: '#fbbf24' },
  { id: 'tag_default2', name: '기본2', color: '#60a5fa' },
];

// Get user-specific storage keys
const getUserStorageKeys = (userId: string) => ({
  transactions: `flp_user_${userId}_transactions`,
  categories: `flp_user_${userId}_categories`,
  tags: `flp_user_${userId}_tags`,
});

// Main App Content with routing
const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    return saved ? JSON.parse(saved) : null;
  });

  const isAuthenticated = currentUser !== null;

  // --- Data Persistence (per-user) ---
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>(DEFAULT_CATEGORIES);
  const [tags, setTags] = useState<TagDef[]>(DEFAULT_TAGS);

  // Load user data when user changes
  useEffect(() => {
    if (currentUser) {
      const keys = getUserStorageKeys(currentUser.id);
      const savedTransactions = localStorage.getItem(keys.transactions);
      const savedCategories = localStorage.getItem(keys.categories);
      const savedTags = localStorage.getItem(keys.tags);

      setTransactions(savedTransactions ? JSON.parse(savedTransactions) : []);
      setCategories(savedCategories ? JSON.parse(savedCategories) : DEFAULT_CATEGORIES);
      setTags(savedTags ? JSON.parse(savedTags) : DEFAULT_TAGS);
    } else {
      setTransactions([]);
      setCategories(DEFAULT_CATEGORIES);
      setTags(DEFAULT_TAGS);
    }
  }, [currentUser?.id]);

  // Save user data when it changes
  useEffect(() => {
    if (currentUser) {
      const keys = getUserStorageKeys(currentUser.id);
      localStorage.setItem(keys.transactions, JSON.stringify(transactions));
    }
  }, [transactions, currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      const keys = getUserStorageKeys(currentUser.id);
      localStorage.setItem(keys.categories, JSON.stringify(categories));
    }
  }, [categories, currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      const keys = getUserStorageKeys(currentUser.id);
      localStorage.setItem(keys.tags, JSON.stringify(tags));
    }
  }, [tags, currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  }, [currentUser]);

  // --- UI State ---
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'categories' | 'tags'>('categories');
  const [trendType, setTrendType] = useState<'yearly' | 'monthly' | 'weekly'>('monthly');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedTagIds(tags.map(t => t.id).concat(['no_tag']));
  }, [tags.length]);

  // --- Input State ---
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newCategory, setNewCategory] = useState(categories[0]?.id || '');
  const [newTag, setNewTag] = useState<string>('no_tag');
  const [newNote, setNewNote] = useState<string>('');
  const [newAmount, setNewAmount] = useState<number>(0);

  // --- Editing State ---
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<Transaction>>({});
  const [editingCategory, setEditingCategory] = useState<CategoryDef | null>(null);
  const [editingTag, setEditingTag] = useState<TagDef | null>(null);

  // --- Auth Functions ---
  const handleLogin = async (email: string, password: string): Promise<void> => {
    const usersJson = localStorage.getItem(STORAGE_KEY_USERS);
    const users: User[] = usersJson ? JSON.parse(usersJson) : [];

    const user = users.find(u => u.email === email);
    if (!user) {
      throw new Error('등록되지 않은 이메일입니다.');
    }

    const passwordHash = hashPassword(password);
    if (user.passwordHash !== passwordHash) {
      throw new Error('비밀번호가 일치하지 않습니다.');
    }

    setCurrentUser(user);
    navigate('/dashboard');
  };

  const handleRegister = async (email: string, password: string, name: string): Promise<void> => {
    const usersJson = localStorage.getItem(STORAGE_KEY_USERS);
    const users: User[] = usersJson ? JSON.parse(usersJson) : [];

    // Check if email already exists
    if (users.find(u => u.email === email)) {
      throw new Error('이미 등록된 이메일입니다.');
    }

    // Create new user
    const newUser: User = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      email,
      name,
      passwordHash: hashPassword(password),
    };

    // Save to users list
    users.push(newUser);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));

    // Auto-login after registration
    setCurrentUser(newUser);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/login');
  };

  // --- CRUD Functions ---
  const addTransaction = () => {
    if (newAmount <= 0 || !newCategory) return;
    const nt: Transaction = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      date: newDate,
      categoryId: newCategory,
      amount: newAmount,
      tagId: newTag === 'no_tag' ? undefined : newTag,
      note: newNote.slice(0, 25)
    };
    setTransactions(prev => [...prev, nt]);
    setNewAmount(0);
    setNewNote('');
  };

  const removeTransaction = (id: string) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const saveEditedTransaction = () => {
    if (!editingTransactionId) return;
    setTransactions(prev => prev.map(t =>
      t.id === editingTransactionId ? { ...t, ...editValues } as Transaction : t
    ));
    setEditingTransactionId(null);
    setEditValues({});
  };

  const addOrUpdateCategory = (cat: Partial<CategoryDef>) => {
    if (!cat.name) return;
    setCategories(prev => {
      if (cat.id) return prev.map(c => c.id === cat.id ? { ...c, ...cat } as CategoryDef : c);
      const newId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      return [...prev, { id: newId, name: cat.name!, type: cat.type || 'expenditure', sourceNode: cat.name!, targetNode: cat.name! }];
    });
    setEditingCategory(null);
  };

  const addOrUpdateTag = (tag: Partial<TagDef>) => {
    if (!tag.name) return;
    setTags(prev => {
      if (tag.id) return prev.map(t => t.id === tag.id ? { ...t, ...tag } as TagDef : t);
      const newId = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
      return [...prev, { id: newId, name: tag.name!, color: tag.color || '#cbd5e1' }];
    });
    setEditingTag(null);
  };

  // --- Analytics ---
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      const isCorrectMonth = d.getFullYear() === selectedYear && (d.getMonth() + 1) === selectedMonth;
      return isCorrectMonth && (selectedTagIds.includes(t.tagId || 'no_tag'));
    });
  }, [transactions, selectedYear, selectedMonth, selectedTagIds]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, t) => {
      const cat = categories.find(c => c.id === t.categoryId);
      if (!cat) return acc;
      if (cat.type === 'income') acc.income += t.amount;
      else if (cat.type === 'expenditure') acc.expense += t.amount;
      else if (cat.type === 'savings') acc.savings += t.amount;
      else if (cat.type === 'investment') acc.investment += t.amount;
      return acc;
    }, { income: 0, expense: 0, savings: 0, investment: 0 });
  }, [filteredTransactions, categories]);

  const ratios = useMemo(() => {
    const inc = totals.income || 1;
    return {
      expense: (totals.expense / inc) * 100,
      savings: (totals.savings / inc) * 100,
      investment: (totals.investment / inc) * 100
    };
  }, [totals]);

  const sankeyData = useMemo(() => calculateSankeyFromTransactions(filteredTransactions, categories), [filteredTransactions, categories]);
  const trendData = useMemo(() => getTrendData(transactions, trendType, selectedYear, selectedMonth, categories), [transactions, trendType, selectedYear, selectedMonth, categories]);

  // Determine current view from route
  const currentView = location.pathname === '/data' ? 'data' : 'dashboard';

  // If not authenticated and not on login page, redirect to login
  if (!isAuthenticated && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  // If authenticated and on login page, redirect to dashboard
  if (isAuthenticated && location.pathname === '/login') {
    return <Navigate to="/dashboard" replace />;
  }

  // Login screen
  if (location.pathname === '/login') {
    return <LoginScreen onLogin={handleLogin} onRegister={handleRegister} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-20 overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-100">
              <Wallet className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight">SH's Cash Flow</h1>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex bg-slate-100 p-1 rounded-xl">
              <button
                onClick={() => navigate('/dashboard')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currentView === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden md:inline">대시보드</span>
              </button>
              <button
                onClick={() => navigate('/data')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${currentView === 'data' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Database className="w-4 h-4" />
                <span className="hidden md:inline">내 데이터</span>
              </button>
            </nav>
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2.5 bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 rounded-xl transition-all"
              title="로그아웃"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 space-y-8">
        <Routes>
          <Route path="/dashboard" element={
            <DashboardScreen
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              setSelectedYear={setSelectedYear}
              setSelectedMonth={setSelectedMonth}
              tags={tags}
              selectedTagIds={selectedTagIds}
              setSelectedTagIds={setSelectedTagIds}
              totals={totals}
              ratios={ratios}
              sankeyData={sankeyData}
              trendType={trendType}
              setTrendType={setTrendType}
              trendData={trendData}
              newDate={newDate}
              newCategory={newCategory}
              newTag={newTag}
              newNote={newNote}
              newAmount={newAmount}
              setNewDate={setNewDate}
              setNewCategory={setNewCategory}
              setNewTag={setNewTag}
              setNewNote={setNewNote}
              setNewAmount={setNewAmount}
              categories={categories}
              addTransaction={addTransaction}
            />
          } />
          <Route path="/data" element={
            <DataManagementScreen
              transactions={transactions}
              categories={categories}
              tags={tags}
              editingTransactionId={editingTransactionId}
              editValues={editValues}
              setEditingTransactionId={setEditingTransactionId}
              setEditValues={setEditValues}
              removeTransaction={removeTransaction}
              saveEditedTransaction={saveEditedTransaction}
            />
          } />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden">
            <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
              <div className="flex gap-4">
                <button
                  onClick={() => setSettingsTab('categories')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all ${settingsTab === 'categories' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <Layers className="w-4 h-4"/> 카테고리
                </button>
                <button
                  onClick={() => setSettingsTab('tags')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all ${settingsTab === 'tags' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <Tags className="w-4 h-4"/> 태그
                </button>
              </div>
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="p-2 hover:bg-white rounded-xl text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30">
              {settingsTab === 'categories' ? (
                <div className="space-y-8">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="이름"
                      value={editingCategory?.name || ''}
                      onChange={e => setEditingCategory(prev => ({ ...prev, name: e.target.value } as any))}
                      className="form-input-custom"
                    />
                    <select
                      value={editingCategory?.type || 'expenditure'}
                      onChange={e => setEditingCategory(prev => ({ ...prev, type: e.target.value as CategoryType } as any))}
                      className="form-input-custom"
                    >
                      <option value="income">수입</option>
                      <option value="savings">저축</option>
                      <option value="investment">투자</option>
                      <option value="expenditure">지출</option>
                    </select>
                    <button
                      onClick={() => addOrUpdateCategory(editingCategory || { name: '', type: 'expenditure' })}
                      className="bg-indigo-600 text-white font-black rounded-2xl transition-transform active:scale-95 shadow-md"
                    >
                      반영
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {(['income', 'expenditure', 'savings', 'investment'] as CategoryType[]).map(type => (
                      <div key={type} className="space-y-3">
                        <div className="text-[10px] font-black uppercase text-slate-400 px-2 tracking-widest">{type}</div>
                        {categories.filter(c => c.type === type).map(c => (
                          <div key={c.id} className="p-4 bg-white border border-slate-200 rounded-2xl flex justify-between items-center group hover:border-indigo-300 transition-all shadow-sm">
                            <span className="font-bold text-slate-700">{c.name}</span>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setEditingCategory(c)} className="p-1 text-slate-400 hover:text-indigo-600">
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button onClick={() => setCategories(prev => prev.filter(cat => cat.id !== c.id))} className="p-1 text-slate-400 hover:text-rose-600">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="태그명"
                      value={editingTag?.name || ''}
                      onChange={e => setEditingTag(prev => ({ ...prev, name: e.target.value } as any))}
                      className="form-input-custom"
                    />
                    <input
                      type="color"
                      value={editingTag?.color || '#fbbf24'}
                      onChange={e => setEditingTag(prev => ({ ...prev, color: e.target.value } as any))}
                      className="w-full h-12 p-1 border rounded-2xl bg-white"
                    />
                    <button
                      onClick={() => addOrUpdateTag(editingTag || { name: '', color: '#fbbf24' })}
                      className="bg-amber-500 text-white font-black rounded-2xl transition-transform active:scale-95 shadow-md"
                    >
                      반영
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    {tags.map(t => (
                      <div key={t.id} className="p-4 bg-white border border-slate-200 rounded-[2rem] flex flex-col items-center group relative hover:border-amber-400 transition-all shadow-sm">
                        <div className="w-8 h-8 rounded-full mb-2 shadow-inner" style={{ backgroundColor: t.color }}></div>
                        <span className="font-black text-xs text-slate-700">{t.name}</span>
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                          <button onClick={() => setEditingTag(t)} className="text-slate-400 hover:text-amber-600">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button onClick={() => setTags(prev => prev.filter(tag => tag.id !== t.id))} className="text-slate-400 hover:text-rose-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`.form-input-custom { @apply px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:bg-white focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 placeholder-slate-300; }`}</style>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
