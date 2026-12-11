import { useMemo } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { catMeta, daysInMonth, fmt, fmtCompact, monthLabel } from '../utils';

const THEMES = {
  dark: { grid: 'rgba(148,163,184,0.12)', axis: '#8b93a7', accent: '#8b5cf6', accent2: '#22d3ee', muted: 'rgba(148,163,184,0.25)' },
  light: { grid: 'rgba(15,23,42,0.08)', axis: '#64748b', accent: '#7c3aed', accent2: '#0891b2', muted: 'rgba(100,116,139,0.25)' },
};

function Tip({ active, payload, label, title }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="chart-tip">
      <div className="tip-label">{title ? title(label, p) : label}</div>
      <div className="tip-value">{fmt(p.value)}</div>
    </div>
  );
}

export default function Charts({ stats, month, theme }) {
  const c = THEMES[theme] || THEMES.dark;

  const daily = useMemo(() => {
    const n = daysInMonth(month);
    const map = Object.fromEntries((stats?.daily || []).map((d) => [d.day, d.total]));
    return Array.from({ length: n }, (_, i) => ({ day: i + 1, total: map[i + 1] || 0 }));
  }, [stats, month]);

  const cats = useMemo(
    () => (stats?.byCategory || []).map((x) => ({ ...x, ...catMeta(x.category) })),
    [stats]
  );

  const trend = useMemo(
    () => (stats?.trend || []).map((t) => ({ ...t, label: monthLabel(t.month, { month: 'short' }), active: t.month === month })),
    [stats, month]
  );

  const total = stats?.total || 0;
  const hasData = total > 0;

  return (
    <section className="charts">
      <div className="card chart-card wide">
        <div className="card-head">
          <div>
            <h3>Daily spending</h3>
            <p className="muted">{monthLabel(month)}</p>
          </div>
        </div>
        {hasData ? (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.accent} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={c.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={c.grid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={fmtCompact} width={56} />
                <Tooltip content={<Tip title={(d) => `${d} ${monthLabel(month, { month: 'short' })}`} />} cursor={{ stroke: c.accent, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="total" stroke={c.accent} strokeWidth={2.5} fill="url(#areaFill)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : <div className="chart-empty">No spending recorded this month.</div>}
      </div>

      <div className="card chart-card">
        <div className="card-head">
          <div>
            <h3>By category</h3>
            <p className="muted">{cats.length} categories</p>
          </div>
        </div>
        {hasData ? (
          <div className="donut-wrap">
            <div className="donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cats} dataKey="total" nameKey="category" innerRadius="66%" outerRadius="92%" paddingAngle={2} stroke="none" isAnimationActive={false}>
                    {cats.map((x) => <Cell key={x.category} fill={x.color} />)}
                  </Pie>
                  <Tooltip content={<Tip title={(_, p) => `${p.payload.emoji} ${p.payload.category}`} />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center">
                <small>Total</small>
                <b>{fmtCompact(total)}</b>
              </div>
            </div>
            <ul className="legend">
              {cats.map((x) => (
                <li key={x.category}>
                  <span className="dot" style={{ background: x.color }} />
                  <span className="lg-name">{x.emoji} {x.category}</span>
                  <span className="lg-val">{((x.total / total) * 100).toFixed(0)}%</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="chart-empty">🍩 Add expenses to see the breakdown</div>
        )}
      </div>

      <div className="card chart-card">
        <div className="card-head">
          <div>
            <h3>6-month trend</h3>
            <p className="muted">Monthly totals</p>
          </div>
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={c.accent2} />
                  <stop offset="100%" stopColor={c.accent} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={c.grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: c.axis, fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={fmtCompact} width={56} />
              <Tooltip content={<Tip title={(label, p) => p.payload.month ? monthLabel(p.payload.month) : label} />} cursor={{ fill: c.grid }} />
              <Bar dataKey="total" radius={[8, 8, 0, 0]} maxBarSize={36} isAnimationActive={false}>
                {trend.map((t) => <Cell key={t.month} fill={t.active ? 'url(#barFill)' : c.muted} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
