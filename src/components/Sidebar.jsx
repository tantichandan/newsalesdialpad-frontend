import React from 'react';
import { formatDuration } from '../utils/helpers';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'dialer',    label: 'Dialer',    icon: '⬡' },
  { id: 'messages',  label: 'Messages',  icon: '◻' },
  { id: 'recordings',label: 'Recordings',icon: '◉' },
  { id: 'history',   label: 'Call History', icon: '≡' },
];

export default function Sidebar({ tab, setTab, callState, elapsed, deviceReady }) {
  const active = callState !== 'idle';
  return (
    <aside style={{
      width: 230, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', padding: '24px 12px',
      position: 'sticky', top: 0, height: '100vh', flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '4px 12px 28px' }}>
        <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--accent)' }}>SalesDial</div>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', marginTop: 3, letterSpacing: '0.5px' }}>+1 (774) 470-3960</div>
      </div>

      {/* Active call pill */}
      {active && (
        <div style={{
          background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.3)',
          borderRadius: 12, padding: '12px 14px', marginBottom: 10,
          animation: 'fadeIn 0.3s ease',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1s infinite' }} />
            <span style={{ fontSize: 10, color: 'var(--accent)', fontFamily: 'var(--mono)', letterSpacing: '1px' }}>
              {callState === 'incoming' ? 'INCOMING' : callState === 'ringing' ? 'RINGING' : 'LIVE CALL'}
            </span>
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>
            {callState === 'incoming' ? 'Answer call ↑' : formatDuration(elapsed)}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => setTab(item.id)} style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px',
            borderRadius: 11, textAlign: 'left', fontSize: 14, fontWeight: tab === item.id ? 600 : 400,
            background: tab === item.id ? 'var(--bg4)' : 'transparent',
            color: tab === item.id ? 'var(--text)' : 'var(--text2)',
            border: tab === item.id ? '1px solid var(--border2)' : '1px solid transparent',
            transition: 'all 0.15s',
          }} onMouseOver={e => { if (tab !== item.id) e.currentTarget.style.background = 'var(--bg3)'; }}
             onMouseOut={e => { if (tab !== item.id) e.currentTarget.style.background = 'transparent'; }}>
            <span style={{ fontSize: 16, width: 18, textAlign: 'center', color: tab === item.id ? 'var(--accent)' : 'inherit' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Status footer */}
      <div style={{ padding: '14px', borderTop: '1px solid var(--border)', marginTop: 12 }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '1px', marginBottom: 6 }}>DEVICE STATUS</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: deviceReady ? 'var(--accent)' : 'var(--text3)',
            animation: deviceReady ? 'pulse 2.5s infinite' : 'none',
          }} />
          <span style={{ fontSize: 12, color: deviceReady ? 'var(--text2)' : 'var(--text3)' }}>
            {deviceReady ? 'Ready' : 'Connecting...'}
          </span>
        </div>
        <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>
          Twilio Voice SDK v2
        </div>
      </div>
    </aside>
  );
}
