const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'spendly_token';

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } },
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth && token === tokenStore.get()) onUnauthorized();
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  // auth
  register: (body) => request('/auth/register', { method: 'POST', body, auth: false }),
  login: (body) => request('/auth/login', { method: 'POST', body, auth: false }),
  me: () => request('/auth/me'),

  // expenses
  list: () => request('/expenses'),
  create: (body) => request('/expenses', { method: 'POST', body }),
  update: (id, body) => request(`/expenses/${id}`, { method: 'PUT', body }),
  remove: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  // budget
  getBudget: (month) => request(`/budget/${month}`),
  setBudget: (month, amount) => request(`/budget/${month}`, { method: 'PUT', body: { amount } }),
};
