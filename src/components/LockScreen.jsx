import React, { useState } from 'react';
import { authLogin } from '../utils/api';

export default function LockScreen({ onUnlock }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const attempt = async () => {
    if (!pw) return;
    setLoading(true);
    try {
      const { token } = await authLogin(pw);
      sessionStorage.setItem('sd_token', token);
      onUnlock();
    } catch {
      setErr('Invalid password. Try again.');
      setShake(true);
      setPw('');
      setTimeout(() => { setShake(false); setErr(''); }, 700);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(74,222,128,0.06) 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%,-60%)', pointerEvents: 'none' }} />

      <div style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 28,
        padding: '52px 44px', width: '100%', maxWidth: 420,
        transform: shake ? 'translateX(-10px)' : 'none',
        transition: 'transform 0.08s ease, box-shadow 0.3s',
        boxShadow: err ? '0 0 0 1px rgba(239,68,68,0.4), 0 24px 60px rgba(0,0,0,0.5)' : '0 24px 60px rgba(0,0,0,0.4)',
        animation: 'slideUp 0.4s ease',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: '0 auto 20px',
            background: 'linear-gradient(135deg, rgba(74,222,128,0.15), rgba(34,211,238,0.15))',
            border: '1px solid rgba(74,222,128,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32,
          }}>📞</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 8 }}>SalesDial Pro</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '0.5px' }}>ENTERPRISE COMMUNICATIONS SUITE</p>
        </div>

        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            type={show ? 'text' : 'password'}
            value={pw}
            onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && attempt()}
            placeholder="Access password"
            autoFocus
            style={{
              width: '100%', background: 'var(--bg3)', border: `1px solid ${err ? 'rgba(239,68,68,0.5)' : 'var(--border2)'}`,
              borderRadius: 14, padding: '15px 48px 15px 18px', color: 'var(--text)',
              fontSize: 15, letterSpacing: show ? 'normal' : '3px', transition: 'border-color 0.2s',
            }}
          />
          <button onClick={() => setShow(s => !s)} style={{
            position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text3)', fontSize: 18, lineHeight: 1, padding: 4,
          }}>{show ? '🙈' : '👁️'}</button>
        </div>

        {err && (
          <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 14, textAlign: 'center', animation: 'fadeIn 0.2s' }}>
            {err}
          </div>
        )}

        <button
          onClick={attempt}
          disabled={loading || !pw}
          style={{
            width: '100%', background: loading || !pw ? 'var(--bg4)' : 'var(--accent)',
            color: loading || !pw ? 'var(--text3)' : '#000',
            borderRadius: 14, padding: '15px', fontSize: 15, fontWeight: 700,
            letterSpacing: '0.3px', transition: 'all 0.2s',
          }}
        >
          {loading ? 'Verifying...' : 'Access Dashboard'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '0.5px' }}>
          SECURED · CALLS RECORDED · AC PREMIUM
        </p>
      </div>
    </div>
  );
}
