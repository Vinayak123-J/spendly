import { shiftMonth } from './utils';

export function getExpenseStats(expenses, month) {
  const monthly = {};
  const categories = {};
  const days = {};
  const monthExpenses = [];
  let largest = 0;

  for (const expense of expenses) {
    const key = expense.date.slice(0, 7);
    monthly[key] = (monthly[key] || 0) + expense.amount;
    if (key !== month) continue;

    monthExpenses.push(expense);
    const day = Number(expense.date.slice(8, 10));
    days[day] = (days[day] || 0) + expense.amount;
    categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
    largest = Math.max(largest, expense.amount);
  }

  return {
    monthExpenses,
    total: monthly[month] || 0,
    count: monthExpenses.length,
    largest,
    prevTotal: monthly[shiftMonth(month, -1)] || 0,
    byCategory: Object.entries(categories)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total),
    daily: Object.entries(days).map(([day, total]) => ({ day: Number(day), total })),
    trend: Array.from({ length: 6 }, (_, index) => {
      const key = shiftMonth(month, index - 5);
      return { month: key, total: monthly[key] || 0 };
    }),
  };
}

export function filterExpenses(expenses, { search, category, sort }) {
  const query = search.trim().toLowerCase();
  return expenses.filter((expense) =>
    (!category || expense.category === category) &&
    [expense.title, expense.note || ''].some((text) => text.toLowerCase().includes(query))
  ).sort((a, b) => {
    const newestFirst = b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
    if (sort === 'date_asc') return -newestFirst;
    if (sort === 'amount_asc') return a.amount - b.amount || newestFirst;
    if (sort === 'amount_desc') return b.amount - a.amount || newestFirst;
    return newestFirst;
  });
}
