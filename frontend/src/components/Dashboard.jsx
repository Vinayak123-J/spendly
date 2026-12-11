import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { currentMonth, todayISO } from '../utils';
import { filterExpenses, getExpenseStats } from '../expenseStats';
import Header from './Header';
import SummaryCards from './SummaryCards';
import ExpenseList from './ExpenseList';
import ExpenseModal from './ExpenseModal';

const Charts = lazy(() => import('./Charts'));

export default function Dashboard({ user, theme, onToggleTheme, onLogout, toast }) {
  const [month, setMonth] = useState(currentMonth());
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [budgetError, setBudgetError] = useState('');
  const [budgetRetry, setBudgetRetry] = useState(0);
  const [filters, setFilters] = useState({ category: '', search: '', sort: 'date_desc' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState({ open: false, expense: null });

  const stats = useMemo(() => getExpenseStats(expenses, month), [expenses, month]);
  const visibleExpenses = filterExpenses(stats.monthExpenses, filters);
  const budget = budgets[month];

  const loadList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setExpenses(await api.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadList(); }, [loadList]);
  useEffect(() => {
    let active = true;
    setBudgetError('');
    api.getBudget(month).then(({ amount }) => {
      if (active) setBudgets((previous) => ({ ...previous, [month]: amount }));
    }).catch((err) => {
      if (active) setBudgetError(err.message);
    });
    return () => { active = false; };
  }, [month, budgetRetry]);

  const refresh = () => {
    if (error) loadList();
    if (budgetError) setBudgetRetry((count) => count + 1);
  };

  const openAdd = useCallback(() => setModal({ open: true, expense: null }), []);

  // Keyboard shortcut: press "N" to add an expense
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (loading || error || modal.open || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        openAdd();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loading, error, modal.open, openAdd]);

  const handleSave = async (data) => {
    if (modal.expense) {
      const saved = await api.update(modal.expense._id, data);
      setExpenses((list) => list.map((expense) => expense._id === saved._id ? saved : expense));
      toast('Expense updated');
    } else {
      const saved = await api.create(data);
      setExpenses((list) => [...list, saved]);
      toast('Expense added');
    }
    setModal({ open: false, expense: null });
    const savedMonth = data.date.slice(0, 7);
    if (savedMonth !== month) setMonth(savedMonth);
  };

  const handleDelete = async (id) => {
    try {
      await api.remove(id);
      setExpenses((list) => list.filter((e) => e._id !== id));
      toast('Expense deleted', 'info');
      return true;
    } catch (e) {
      toast(e.message, 'error');
      return false;
    }
  };

  const handleBudget = async (amount) => {
    try {
      const b = await api.setBudget(month, amount);
      setBudgets((previous) => ({ ...previous, [month]: b.amount }));
      toast('Budget saved');
      return true;
    } catch (e) {
      toast(e.message, 'error');
      return false;
    }
  };

  const defaultDate = month === currentMonth() ? todayISO() : `${month}-01`;

  return (
    <div className="app">
      <Header
        user={user}
        month={month}
        onMonthChange={setMonth}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onAdd={loading || error ? undefined : openAdd}
        onLogout={onLogout}
      />

      {(error || budgetError) && (
        <div className="banner error">
          <span>⚠️ {error || budgetError}</span>
          <button className="btn ghost sm" onClick={refresh}>Retry</button>
        </div>
      )}

      <main className="main">
        <SummaryCards key={month} stats={stats} budget={budget} budgetError={budgetError} month={month} onBudgetSave={handleBudget} />
        <Suspense fallback={<p className="muted" role="status">Loading charts…</p>}>
          <Charts stats={stats} month={month} theme={theme} />
        </Suspense>
        <ExpenseList
          expenses={visibleExpenses}
          loading={loading}
          filters={filters}
          onFiltersChange={setFilters}
          onEdit={(expense) => setModal({ open: true, expense })}
          onDelete={handleDelete}
          onAdd={openAdd}
        />
      </main>

      <button disabled={loading || Boolean(error)} className="fab" onClick={openAdd} aria-label="Add expense">＋</button>

      <ExpenseModal
        open={modal.open}
        expense={modal.expense}
        defaultDate={defaultDate}
        onClose={() => setModal({ open: false, expense: null })}
        onSave={handleSave}
      />
    </div>
  );
}
