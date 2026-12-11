import { useMemo, useState } from 'react';
import { CATEGORIES, catMeta, dateLabel, fmt } from '../utils';

function ExpenseItem({ expense, onEdit, onDelete, index, showDate }) {
  const meta = catMeta(expense.category);
  const [confirming, setConfirming] = useState(false);

  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    const deleted = await onDelete(expense._id);
    if (!deleted) setDeleting(false);
  };

  return (
    <li className={"item" + (confirming ? ' confirming' : '')} style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}>
      <div className="item-ico" style={{ background: `${meta.color}22`, color: meta.color }}>{meta.emoji}</div>
      <div className="item-body">
        <div className="item-title">{expense.title}</div>
        <div className="item-meta">
          <span className="tag" style={{ color: meta.color, borderColor: `${meta.color}55` }}>{expense.category}</span>
          <span>{expense.paymentMethod}</span>
          {showDate && <time dateTime={expense.date}>{dateLabel(expense.date)}</time>}
          {expense.note && <span className="item-note" title={expense.note}>· {expense.note}</span>}
        </div>
      </div>
      <div className="item-amount">−{fmt(expense.amount)}</div>
      <div className="item-actions">
        <button className="icon-btn xs" onClick={() => onEdit(expense)} title="Edit" aria-label="Edit expense">✏️</button>
        {confirming ? (
          <>
            <button className="btn ghost xs" onClick={() => setConfirming(false)} disabled={deleting}>Cancel</button>
            <button className="btn danger xs" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Confirm delete'}
            </button>
          </>
        ) : (
          <button className="icon-btn xs" onClick={() => setConfirming(true)} title="Delete" aria-label="Delete expense">🗑️</button>
        )}
      </div>
    </li>
  );
}

export default function ExpenseList({ expenses, loading, filters, onFiltersChange, onEdit, onDelete, onAdd }) {
  const set = (k, v) => onFiltersChange((f) => ({ ...f, [k]: v }));
  const byDate = filters.sort.startsWith('date');

  const groups = useMemo(() => {
    if (!byDate) return [{ key: 'all', label: null, items: expenses }];
    const map = new Map();
    expenses.forEach((e) => {
      const key = e.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(e);
    });
    return [...map.entries()].map(([key, items]) => ({
      key, label: dateLabel(key), items, total: items.reduce((s, x) => s + x.amount, 0),
    }));
  }, [expenses, byDate]);

  const filteredTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const filtering = filters.category || filters.search;

  let idx = 0;
  return (
    <section className="card list-card">
      <div className="card-head list-head">
        <div>
          <h3>Transactions</h3>
          <p className="muted">
            {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
            {filtering ? ` · ${fmt(filteredTotal)} filtered` : ''}
          </p>
        </div>
        <div className="list-controls">
          <div className="search">
            <span>🔍</span>
            <input value={filters.search} onChange={(e) => set('search', e.target.value)} placeholder="Search expenses…" aria-label="Search expenses" />
            {filters.search && <button className="clear" aria-label="Clear search" onClick={() => set('search', '')}>✕</button>}
          </div>
          <select aria-label="Sort expenses" value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="amount_asc">Lowest amount</option>
          </select>
        </div>
      </div>

      <div className="chips">
        <button className={`chip ${!filters.category ? 'active' : ''}`} onClick={() => set('category', '')}>All</button>
        {CATEGORIES.map((c) => (
          <button
            key={c.name}
            className={`chip ${filters.category === c.name ? 'active' : ''}`}
            style={filters.category === c.name ? { background: c.color, borderColor: c.color } : undefined}
            onClick={() => set('category', filters.category === c.name ? '' : c.name)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {loading && expenses.length === 0 ? (
        <ul className="list">
          {[0, 1, 2, 3].map((i) => <li key={i} className="item skeleton" />)}
        </ul>
      ) : expenses.length === 0 ? (
        <div className="empty">
          <div className="empty-ico">{filtering ? '🔎' : '🧾'}</div>
          <h4>{filtering ? 'No matching expenses' : 'No expenses this month'}</h4>
          <p className="muted">
            {filtering ? 'Try a different search or category.' : 'Start tracking by adding your first expense.'}
          </p>
          {!filtering && <button className="btn primary" onClick={onAdd}>＋ Add expense</button>}
        </div>
      ) : (
        <div className={`groups ${loading ? 'dim' : ''}`}>
          {groups.map((g) => (
            <div key={g.key} className="group">
              {g.label && (
                <div className="group-head">
                  <span>{g.label}</span>
                  <span>{fmt(g.total)}</span>
                </div>
              )}
              <ul className="list">
                {g.items.map((e) => (
                  <ExpenseItem key={e._id} expense={e} onEdit={onEdit} onDelete={onDelete} index={idx++} showDate={!byDate} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
