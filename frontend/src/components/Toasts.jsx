const ICONS = { success: '✅', error: '⚠️', info: 'ℹ️' };

export default function Toasts({ toasts }) {
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{ICONS[t.type] || ICONS.info}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
