import { useState } from 'react';
import { api } from '../api';

const empty = { name: '', email: '', password: '', confirm: '' };

export default function AuthPage({ onAuth, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isLogin = mode === 'login';

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined, form: undefined }));
  };

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setForm((f) => ({ ...empty, email: f.email }));
  };

  const validate = () => {
    const e = {};
    if (!isLogin && !form.name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (form.password.length < 6) e.password = 'At least 6 characters';
    if (!isLogin && form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = isLogin
        ? { email: form.email.trim(), password: form.password }
        : { name: form.name.trim(), email: form.email.trim(), password: form.password };
      const data = isLogin ? await api.login(payload) : await api.register(payload);
      onAuth(data, !isLogin);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 6) s += 1;
    if (p.length >= 10) s += 1;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s += 1;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s += 1;
    return s;
  })();
  const strengthLabel = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][strength];

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>

      <button className="icon-btn theme-float" onClick={onToggleTheme} title="Toggle theme">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      <section className="auth-hero">
        <div className="brand">
          <div className="logo">₹</div>
          <div>
            <h1>Spendly</h1>
            <p>Personal expense tracker</p>
          </div>
        </div>
        <h2>
          Know where every <span className="grad">rupee</span> goes.
        </h2>
        <p className="hero-sub">
          Track daily spending, set monthly budgets, and see beautiful breakdowns of your money — all in one place.
        </p>
        <ul className="hero-points">
          <li><span>📊</span> Live charts by category, day and month</li>
          <li><span>🎯</span> Monthly budgets with smart alerts</li>
          <li><span>🔒</span> Your data stays private to your account</li>
        </ul>
        <div className="hero-preview">
          <div className="pv-row"><span className="pv-ico" style={{ background: '#f9731622' }}>🍔</span><span>Swiggy dinner</span><b>₹420</b></div>
          <div className="pv-row"><span className="pv-ico" style={{ background: '#06b6d422' }}>🚕</span><span>Metro recharge</span><b>₹200</b></div>
          <div className="pv-row"><span className="pv-ico" style={{ background: '#3b82f622' }}>📚</span><span>Udemy course</span><b>₹499</b></div>
        </div>
      </section>

      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={submit} noValidate>
          <div className="auth-tabs">
            <button type="button" className={isLogin ? 'active' : ''} onClick={() => switchMode('login')}>Log in</button>
            <button type="button" className={!isLogin ? 'active' : ''} onClick={() => switchMode('register')}>Sign up</button>
            <span className="tab-indicator" style={{ transform: `translateX(${isLogin ? 0 : 100}%)` }} />
          </div>

          <div className="auth-head" key={mode}>
            <h3>{isLogin ? 'Welcome back 👋' : 'Create your account ✨'}</h3>
            <p>{isLogin ? 'Log in to see your expenses.' : 'It takes less than a minute.'}</p>
          </div>

          {errors.form && <div className="form-error">{errors.form}</div>}

          {!isLogin && (
            <label className="field">
              <span>Full name</span>
              <input value={form.name} onChange={set('name')} placeholder="Hemanth Kumar" autoComplete="name" autoFocus />
              {errors.name && <small className="err">{errors.name}</small>}
            </label>
          )}

          <label className="field">
            <span>Email</span>
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" autoFocus={isLogin} />
            {errors.email && <small className="err">{errors.email}</small>}
          </label>

          <label className="field">
            <span>Password</span>
            <div className="pw-wrap">
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                placeholder="••••••••"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw((s) => !s)}>
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <small className="err">{errors.password}</small>}
            {!isLogin && form.password && (
              <div className="strength">
                <div className="strength-bar">
                  {[0, 1, 2, 3].map((i) => <i key={i} className={i < strength ? `on s${strength}` : ''} />)}
                </div>
                <small>{strengthLabel}</small>
              </div>
            )}
          </label>

          {!isLogin && (
            <label className="field">
              <span>Confirm password</span>
              <input
                type={showPw ? 'text' : 'password'}
                value={form.confirm}
                onChange={set('confirm')}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              {errors.confirm && <small className="err">{errors.confirm}</small>}
            </label>
          )}

          <button className="btn primary block" disabled={loading}>
            {loading ? <span className="spinner sm" /> : isLogin ? 'Log in' : 'Create account'}
          </button>

          <p className="auth-switch">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button type="button" className="link-btn" onClick={() => switchMode(isLogin ? 'register' : 'login')}>
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}
