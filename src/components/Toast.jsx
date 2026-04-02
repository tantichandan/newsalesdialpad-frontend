import React from 'react';

const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
const colors = {
  success: { bg: 'rgba(74,222,128,0.12)', border: 'rgba(74,222,128,0.3)', text: '#4ade80' },
  error:   { bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.3)',  text: '#ef4444' },
  info:    { bg: 'rgba(34,211,238,0.12)', border: 'rgba(34,211,238,0.3)', text: '#22d3ee' },
  warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', text: '#f59e0b' },
};

export default function Toast({ toasts }) {
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9999, maxWidth: 360 }}>
      {toasts.map(t => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} style={{
            background: c.bg, border: `1px solid ${c.border}`, borderRadius: 12,
            padding: '12px 18px', fontSize: 13, color: 'var(--text)',
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
            animation: 'slideIn 0.2s ease',
            backdropFilter: 'blur(8px)',
          }}>
            <span style={{ color: c.text, fontWeight: 700, fontSize: 14 }}>{icons[t.type]}</span>
            <span>{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
}
