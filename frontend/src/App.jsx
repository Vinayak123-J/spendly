import { useCallback, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import Toasts from './components/Toasts';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('spendly_theme') || 'dark'; } catch { return 'dark'; }
  });
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('spendly_theme', theme); } catch { /* ignore */ }
  }, [theme]);

  const toast = useCallback((msg, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const logout = useCallback((message) => {
    tokenStore.clear();
    setUser(null);
    if (message) toast(message, 'info');
  }, [toast]);

  // If any request returns 401, send the user back to the login page
  useEffect(() => {
    setUnauthorizedHandler(() => logout('Your session ended. Please log in again.'));
  }, [logout]);

  // Restore session on load
  useEffect(() => {
    if (!tokenStore.get()) { setChecking(false); return; }
    api.me()
      .then(({ user: u }) => setUser(u))
      .catch((err) => {
        if (tokenStore.get()) toast(err.message, 'error');
      })
      .finally(() => setChecking(false));
  }, [toast]);

  const handleAuth = ({ token, user: u }, isNew) => {
    tokenStore.set(token);
    setUser(u);
    toast(isNew ? `Welcome to Spendly, ${u.name.split(' ')[0]}! 🎉` : `Welcome back, ${u.name.split(' ')[0]}!`);
  };

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  if (checking) {
    return (
      <div className="splash">
        <div className="logo big">₹</div>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      {user ? (
        <Dashboard
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={() => logout('You have been logged out')}
          toast={toast}
        />
      ) : (
        <AuthPage onAuth={handleAuth} theme={theme} onToggleTheme={toggleTheme} />
      )}
      <Toasts toasts={toasts} />
    </>
  );
}
