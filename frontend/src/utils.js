export const CATEGORIES = [
  { name: 'Food', emoji: '🍔', color: '#f97316' },
  { name: 'Groceries', emoji: '🛒', color: '#84cc16' },
  { name: 'Transport', emoji: '🚕', color: '#06b6d4' },
  { name: 'Shopping', emoji: '🛍️', color: '#ec4899' },
  { name: 'Bills', emoji: '💡', color: '#eab308' },
  { name: 'Entertainment', emoji: '🎬', color: '#a855f7' },
  { name: 'Health', emoji: '💊', color: '#ef4444' },
  { name: 'Education', emoji: '📚', color: '#3b82f6' },
  { name: 'Travel', emoji: '✈️', color: '#14b8a6' },
  { name: 'Other', emoji: '📦', color: '#64748b' },
];

export const PAYMENT_METHODS = ['UPI', 'Cash', 'Card', 'Net Banking', 'Other'];

export const catMeta = (name) => CATEGORIES.find((c) => c.name === name) || CATEGORIES[CATEGORIES.length - 1];

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const inrShort = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const fmt = (n) => inr.format(n || 0);
export const fmtShort = (n) => inrShort.format(Math.round(n || 0));
export const fmtCompact = (n) => {
  const v = n || 0;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}k`;
  return `₹${Math.round(v)}`;
};

const pad = (n) => String(n).padStart(2, '0');

export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const shiftMonth = (month, delta) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

export const monthLabel = (month, opts = { month: 'long', year: 'numeric' }) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', opts);
};

export const daysInMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Days of the month that have "happened" (used for avg/day)
export const elapsedDays = (month) => {
  const cur = currentMonth();
  if (month === cur) return new Date().getDate();
  if (month < cur) return daysInMonth(month);
  return 0;
};

export const dateLabel = (iso) => {
  const day = iso.slice(0, 10);
  const today = todayISO();
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const yesterday = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`;
  if (day === today) return 'Today';
  if (day === yesterday) return 'Yesterday';
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '?';
