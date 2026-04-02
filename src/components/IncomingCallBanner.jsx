import React, { useEffect, useState } from 'react';

export default function IncomingCallBanner({ callInfo, onAccept, onReject }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 50);
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Incoming Call', {
        body: `From: ${callInfo?.from || 'Unknown'}`,
        icon: '/favicon.ico',
        tag: 'incoming-call',
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') {
          new Notification('Incoming Call', { body: `From: ${callInfo?.from || 'Unknown'}` });
        }
      });
    }
  }, []);

  return (
    <div style={{
      position: 'fixed', top: 24, right: 24, zIndex: 10000,
      background: 'var(--bg2)', border: '1px solid rgba(74,222,128,0.5)',
      borderRadius: 20, padding: '20px 24px', width: 320,
      boxShadow: '0 0 0 4px rgba(74,222,128,0.08), 0 24px 64px rgba(0,0,0,0.6)',
      transform: visible ? 'translateY(0)' : 'translateY(-20px)',
      opacity: visible ? 1 : 0,
      transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
    }}>
      {/* Pulsing ring */}
      <div style={{ position: 'absolute', top: -2, left: -2, right: -2, bottom: -2, borderRadius: 22, border: '2px solid rgba(74,222,128,0.3)', animation: 'ripple 1.5s infinite' }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: 'var(--accent-dim)', border: '1px solid rgba(74,222,128,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
          animation: 'pulse 1s infinite',
        }}>📞</div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)', letterSpacing: '1px', marginBottom: 4 }}>INCOMING CALL</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{callInfo?.from || 'Unknown'}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onReject} style={{
          flex: 1, background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12, padding: '12px', color: 'var(--danger)', fontWeight: 700, fontSize: 14,
          transition: 'all 0.2s',
        }} onMouseOver={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
           onMouseOut={e => e.currentTarget.style.background = 'var(--danger-dim)'}>
          🔴 Decline
        </button>
        <button onClick={onAccept} style={{
          flex: 1, background: 'var(--accent)', border: 'none',
          borderRadius: 12, padding: '12px', color: '#000', fontWeight: 700, fontSize: 14,
          transition: 'all 0.2s',
        }} onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
           onMouseOut={e => e.currentTarget.style.opacity = '1'}>
          ✅ Answer
        </button>
      </div>
    </div>
  );
}
