import { useState } from 'react';
import { catMeta, elapsedDays, fmt } from '../utils';

export default function SummaryCards({ stats, budget, budgetError, month, onBudgetSave }) {
  const total = stats?.total || 0;
  const prev = stats?.prevTotal || 0;
  const change = prev > 0 ? ((total - prev) / prev) * 100 : null;
  const days = elapsedDays(month);
  const avg = days ? total / days : 0;
  const top = stats?.byCategory?.[0];
  const topMeta = top ? catMeta(top.category) : null;

  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState('');

  const pct = budget > 0 ? (total / budget) * 100 : 0;
  const remaining = budget - total;
  const status = remaining < -0.000001 ? 'over' : pct >= 80 ? 'warn' : 'ok';

  const startEdit = () => { setVal(budget ? String(budget) : ''); setEditing(true); };
  const [saving, setSaving] = useState(false);
  const saveBudget = async (e) => {
    e.preventDefault();
    const n = Number(val);
    if (saving || !Number.isFinite(n) || n < 0) return;
    setSaving(true);
    if (await onBudgetSave(n)) setEditing(false);
    setSaving(false);
  };

  return (
    <section className="cards">
      <div className="card stat hero-card">
        <div className="stat-top">
          <span className="stat-label">Total spent</span>
          <span className="stat-ico">💸</span>
        </div>
        <div className="stat-value">{fmt(total)}</div>
        <div className="stat-foot">
          {change === null ? (
            <span className="muted">{stats?.count || 0} transactions</span>
          ) : (
            <span className={`pill ${change > 0 ? 'up' : 'down'}`}>
              {change > 0 ? '▲' : '▼'} {Math.abs(change).toFixed(1)}% vs last month
            </span>
          )}
        </div>
      </div>

      <div className={`card stat budget ${budget > 0 ? status : ''}`}>
        <div className="stat-top">
          <span className="stat-label">Monthly budget</span>
          {!editing && budget > 0 && (
            <button className="icon-btn xs" onClick={startEdit} title="Edit budget">✏️</button>
          )}
        </div>
        {editing ? (
          <form className="budget-form" onSubmit={saveBudget}>
            <div className="input-prefix">
              <span>₹</span>
              <input type="number" min="0" step="0.01" aria-label="Monthly budget amount" required autoFocus value={val} onChange={(e) => setVal(e.target.value)} placeholder="20000" />
            </div>
            <button className="btn primary sm" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            <button type="button" className="btn ghost sm" onClick={() => setEditing(false)}>✕</button>
          </form>
        ) : budget === undefined ? (
          <p className="muted">{budgetError ? 'Budget unavailable' : 'Loading budget…'}</p>
        ) : budget > 0 ? (
          <>
            <div className="stat-value">
              {fmt(Math.abs(remaining))}
              <small>{remaining >= 0 ? ' left' : ' over'}</small>
            </div>
            <div className="progress" role="progressbar" aria-label="Monthly budget used" aria-valuenow={Math.min(100, Math.round(pct))}><div style={{ width: `${Math.min(100, pct)}%` }} /></div>
            <div className="stat-foot">
              <span className="muted">{pct.toFixed(0)}% of {fmt(budget)} used</span>
              {status === 'over' && <span className="pill up">Over budget</span>}
              {status === 'warn' && <span className="pill warn">Almost there</span>}
            </div>
          </>
        ) : (
          <div className="budget-empty">
            <p className="muted">No budget set for this month.</p>
            <button className="btn ghost sm" onClick={startEdit}>🎯 Set budget</button>
          </div>
        )}
      </div>

      <div className="card stat">
        <div className="stat-top">
          <span className="stat-label">Average per day</span>
          <span className="stat-ico">📅</span>
        </div>
        <div className="stat-value">{fmt(avg)}</div>
        <div className="stat-foot">
          <span className="muted">Largest: {fmt(stats?.largest || 0)}</span>
        </div>
      </div>

      <div className="card stat">
        <div className="stat-top">
          <span className="stat-label">Top category</span>
          <span className="stat-ico">{topMeta?.emoji || '🏷️'}</span>
        </div>
        <div className="stat-value small">{top ? top.category : '—'}</div>
        <div className="stat-foot">
          {top ? (
            <span className="muted">
              {fmt(top.total)} · {total ? ((top.total / total) * 100).toFixed(0) : 0}% of spending
            </span>
          ) : (
            <span className="muted">No expenses yet</span>
          )}
        </div>
      </div>
    </section>
  );
}
