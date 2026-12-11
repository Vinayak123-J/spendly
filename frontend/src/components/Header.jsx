import { useEffect, useRef, useState } from 'react';
import { currentMonth, initials, monthLabel, shiftMonth } from '../utils';

export default function Header({ user, month, onMonthChange, theme, onToggleTheme, onAdd, onLogout }) {
  const isCurrent = month === currentMonth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className="header">
      <div className="brand">
        <div className="logo">₹</div>
        <div>
          <h1>Spendly</h1>
          <p>Hi, {user.name.split(' ')[0]} 👋</p>
        </div>
      </div>

      <div className="month-nav">
        <button className="icon-btn" onClick={() => onMonthChange(shiftMonth(month, -1))} aria-label="Previous month">‹</button>
        <div className="month-label">
          <span key={month} className="fade-in">{monthLabel(month)}</span>
          {!isCurrent && (
            <button className="link-btn" onClick={() => onMonthChange(currentMonth())}>Jump to this month</button>
          )}
        </div>
        <button className="icon-btn" onClick={() => onMonthChange(shiftMonth(month, 1))} aria-label="Next month">›</button>
      </div>

      <div className="header-actions">
        <button className="icon-btn" onClick={onToggleTheme} title="Toggle theme">{theme === 'dark' ? '☀️' : '🌙'}</button>
        <button className="btn primary hide-sm" onClick={onAdd} disabled={!onAdd} title="Shortcut: N">
          <span className="plus">＋</span> Add expense
        </button>
        <div className="user-menu" ref={menuRef}>
          <button className="avatar" onClick={() => setMenuOpen((o) => !o)} aria-label="Account menu">
            {initials(user.name)}
          </button>
          {menuOpen && (
            <div className="dropdown">
              <div className="dd-user">
                <div className="avatar sm">{initials(user.name)}</div>
                <div>
                  <b>{user.name}</b>
                  <small>{user.email}</small>
                </div>
              </div>
              <button className="dd-item danger" onClick={onLogout}>↪ Log out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
