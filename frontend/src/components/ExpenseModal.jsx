import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, PAYMENT_METHODS } from '../utils';

const blank = { title: '', amount: '', category: 'Food', date: '', paymentMethod: 'UPI', note: '' };

export default function ExpenseModal({ open, expense, defaultDate, onClose, onSave }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      expense
        ? {
            title: expense.title,
            amount: String(expense.amount),
            category: expense.category,
            date: expense.date.slice(0, 10),
            paymentMethod: expense.paymentMethod,
            note: expense.note || '',
          }
        : { ...blank, date: defaultDate }
    );
    setErrors({});
  }, [open, expense, defaultDate]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && !pending.current) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (pending.current) return;
    const e = {};
    const amount = Number(form.amount);
    if (!form.amount || !Number.isFinite(amount) || amount <= 0) e.amount = 'Enter an amount greater than 0';
    if (!form.title.trim()) e.title = 'Give this expense a name';
    if (!form.date) e.date = 'Pick a date';
    if (Object.keys(e).length) { setErrors(e); return; }

    pending.current = true;
    setSaving(true);
    try {
      await onSave({ ...form, title: form.title.trim(), note: form.note.trim(), amount });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={(e) => { if (!pending.current && e.target === e.currentTarget) onClose(); }}>
      <form className="modal" role="dialog" aria-modal="true" aria-labelledby="expense-heading" onSubmit={submit} noValidate>
        <div className="modal-head">
          <h3 id="expense-heading">{expense ? 'Edit expense' : 'New expense'}</h3>
          <button type="button" className="icon-btn" onClick={onClose} disabled={saving} aria-label="Close">✕</button>
        </div>

        {errors.form && <div className="form-error" role="alert">{errors.form}</div>}

        <div className="amount-input">
          <span>₹</span>
          <input
            type="number"
            inputMode="decimal" aria-label="Amount"
            min="0"
            step="0.01"
            placeholder="0"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            autoFocus
          />
        </div>
        {errors.amount && <small className="err center">{errors.amount}</small>}

        <label className="field">
          <span>What was it for?</span>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Lunch at canteen" maxLength={100} />
          {errors.title && <small className="err">{errors.title}</small>}
        </label>

        <div className="field">
          <span>Category</span>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.name} aria-pressed={form.category === c.name}
                className={`cat-opt ${form.category === c.name ? 'active' : ''}`}
                style={form.category === c.name ? { borderColor: c.color, background: `${c.color}1f` } : undefined}
                onClick={() => set('category', c.name)}
              >
                <span className="cat-emoji">{c.emoji}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="row-2">
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)} />
            {errors.date && <small className="err">{errors.date}</small>}
          </label>
          <div className="field">
            <span>Paid with</span>
            <div className="segmented">
              {PAYMENT_METHODS.map((m) => (
                <button type="button" key={m} aria-pressed={form.paymentMethod === m} className={form.paymentMethod === m ? 'active' : ''} onClick={() => set('paymentMethod', m)}>
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="field">
          <span>Note <em className="muted">(optional)</em></span>
          <textarea rows={2} value={form.note} onChange={(e) => set('note', e.target.value)} placeholder="Leave blank or add a reminder" maxLength={300} />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn primary" disabled={saving}>
            {saving ? <span className="spinner sm" /> : expense ? 'Save changes' : 'Add expense'}
          </button>
        </div>
      </form>
    </div>
  );
}
