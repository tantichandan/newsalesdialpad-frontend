import React, { useState, useEffect } from 'react';
import { formatDuration } from '../utils/helpers';

const DIALPAD = [
  ['1', ''],   ['2', 'ABC'], ['3', 'DEF'],
  ['4', 'GHI'],['5', 'JKL'], ['6', 'MNO'],
  ['7', 'PQRS'],['8','TUV'], ['9', 'WXYZ'],
  ['*', ''],   ['0', '+'],   ['#', ''],
];

export default function Dialer({ twilioDevice, addToast }) {
  const { deviceReady, callState, callInfo, elapsed, muted, onHold,
          makeCall, acceptCall, rejectCall, hangup, toggleMute,
          sendDigit, setOnHoldState } = twilioDevice;

  const [number, setNumber] = useState('');
  const [forwardTo, setForwardTo] = useState(() => localStorage.getItem('sd_forward') || '');
  const [showDTMF, setShowDTMF] = useState(false);
  const [dtmfInput, setDtmfInput] = useState('');

  const press = (d) => {
    if (callState === 'in-progress') { sendDigit(d); setDtmfInput(p => p + d); }
    else setNumber(n => n + d);
  };

  const backspace = () => setNumber(n => n.slice(0, -1));

  const dial = () => {
    if (!number) { addToast('Enter a phone number', 'error'); return; }
    if (!deviceReady) { addToast('Voice device not ready yet', 'error'); return; }
    makeCall(number, forwardTo ? { ForwardTo: forwardTo } : {});
  };

  const saveForward = () => {
    localStorage.setItem('sd_forward', forwardTo);
    addToast('Forward number saved', 'success');
  };

  const isActive = callState !== 'idle';
  const isIncoming = callState === 'incoming';
  const isConnected = callState === 'in-progress';
  const isRinging = callState === 'ringing';

  return (
    <div style={{ padding: '36px 40px', display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start', animation: 'slideUp 0.3s ease' }}>

      {/* Dialer card */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-2xl)', padding: 28, width: 340, flexShrink: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'var(--accent)', fontSize: 16 }}>⬡</span> Dialer
          {!deviceReady && <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--accent3)', fontFamily: 'var(--mono)' }}>⏳ initializing...</span>}
          {deviceReady && <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>● ready</span>}
        </div>

        {/* Number display */}
        <div style={{
          background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 14,
          padding: '16px 18px', marginBottom: 20, minHeight: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {isConnected && showDTMF ? (
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', marginBottom: 4 }}>DTMF TONES</div>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '4px', fontFamily: 'var(--mono)', color: 'var(--accent2)' }}>{dtmfInput || '—'}</div>
            </div>
          ) : (
            <span style={{
              flex: 1, fontSize: isActive ? 16 : 22, fontWeight: 700,
              letterSpacing: isActive ? '0' : '2px', fontFamily: 'var(--mono)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              color: isActive ? 'var(--text)' : number ? 'var(--text)' : 'var(--text3)',
            }}>
              {isActive ? (callInfo?.from || callInfo?.to || number || 'Unknown') : (number || 'Enter number')}
            </span>
          )}
          {!isActive && number && (
            <button onClick={backspace} style={{ color: 'var(--text3)', fontSize: 18, padding: '0 4px', lineHeight: 1 }}>⌫</button>
          )}
        </div>

        {/* Active call status bar */}
        {isActive && (
          <div style={{
            background: isIncoming ? 'var(--accent2-dim)' : isRinging ? 'var(--accent3-dim)' : 'var(--accent-dim)',
            border: `1px solid ${isIncoming ? 'rgba(34,211,238,0.3)' : isRinging ? 'rgba(245,158,11,0.3)' : 'rgba(74,222,128,0.3)'}`,
            borderRadius: 10, padding: '10px 14px', marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: isIncoming ? 'var(--accent2)' : isRinging ? 'var(--accent3)' : 'var(--accent)',
              animation: 'pulse 1s infinite',
            }} />
            <span style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--text2)', flex: 1 }}>
              {isIncoming ? 'INCOMING CALL' : isRinging ? 'RINGING...' : `CONNECTED · ${formatDuration(elapsed)}`}
            </span>
            {isConnected && (
              <button onClick={() => setShowDTMF(s => !s)} style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', padding: '2px 6px', border: '1px solid var(--border2)', borderRadius: 4 }}>
                {showDTMF ? 'DIAL' : 'DTMF'}
              </button>
            )}
          </div>
        )}

        {/* Dialpad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
          {DIALPAD.map(([digit, sub]) => (
            <button key={digit} onClick={() => press(digit)} style={{
              background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 12,
              padding: '16px 8px', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              color: 'var(--text)', transition: 'background 0.1s, transform 0.1s',
              minHeight: 56,
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.95)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            onMouseOver={e => e.currentTarget.style.background = 'var(--bg4)'}
            onMouseOut={e => { e.currentTarget.style.background = 'var(--bg3)'; e.currentTarget.style.transform = 'scale(1)'; }}>
              <span style={{ fontSize: 20, fontWeight: 600, fontFamily: 'var(--mono)', lineHeight: 1 }}>{digit}</span>
              {sub && <span style={{ fontSize: 8, color: 'var(--text3)', letterSpacing: '1.5px', marginTop: 3 }}>{sub}</span>}
            </button>
          ))}
        </div>

        {/* Call controls */}
        {!isActive && (
          <button onClick={dial} disabled={!deviceReady} style={{
            width: '100%', background: deviceReady ? 'var(--accent)' : 'var(--bg4)',
            color: deviceReady ? '#000' : 'var(--text3)',
            borderRadius: 50, padding: '17px', fontSize: 15, fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 0.2s', letterSpacing: '0.3px',
          }}
          onMouseOver={e => { if (deviceReady) e.currentTarget.style.transform = 'scale(1.02)'; }}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
            <span>📞</span> {deviceReady ? 'Call' : 'Device Loading...'}
          </button>
        )}

        {isIncoming && (
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={rejectCall} style={{
              flex: 1, background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 50, padding: '17px', fontSize: 15, fontWeight: 700,
              color: 'var(--danger)', transition: 'all 0.15s',
            }}>🔴 Decline</button>
            <button onClick={acceptCall} style={{
              flex: 1, background: 'var(--accent)', borderRadius: 50,
              padding: '17px', fontSize: 15, fontWeight: 700, color: '#000', transition: 'all 0.15s',
            }}>✅ Answer</button>
          </div>
        )}

        {(isRinging || isConnected) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={toggleMute} style={{
                flex: 1, borderRadius: 12, padding: '12px',
                background: muted ? 'var(--danger-dim)' : 'var(--bg3)',
                border: `1px solid ${muted ? 'rgba(239,68,68,0.4)' : 'var(--border)'}`,
                color: muted ? 'var(--danger)' : 'var(--text2)',
                fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              }}>{muted ? '🔇 Muted' : '🎤 Mute'}</button>
              <button onClick={() => setOnHoldState(h => !h)} style={{
                flex: 1, borderRadius: 12, padding: '12px',
                background: onHold ? 'var(--accent3-dim)' : 'var(--bg3)',
                border: `1px solid ${onHold ? 'rgba(245,158,11,0.4)' : 'var(--border)'}`,
                color: onHold ? 'var(--accent3)' : 'var(--text2)',
                fontSize: 13, fontWeight: 500, transition: 'all 0.2s',
              }}>{onHold ? '▶ Resume' : '⏸ Hold'}</button>
            </div>
            <button onClick={hangup} style={{
              width: '100%', background: 'var(--danger)', borderRadius: 50,
              padding: '17px', fontSize: 15, fontWeight: 800, color: '#fff',
              transition: 'all 0.2s',
            }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}>
              🔴 End Call
            </button>
          </div>
        )}
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, minWidth: 280, display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Forward number */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>📲 Forward Incoming Calls</div>
          <p style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.6, marginBottom: 14 }}>
            Enter your personal mobile number. When someone calls <span style={{ color: 'var(--text2)' }}>+1 (774) 470-3960</span>, it will ring both your browser and your mobile device simultaneously.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={forwardTo}
              onChange={e => setForwardTo(e.target.value)}
              placeholder="+1 (555) 000-0000"
              style={{
                flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)',
                borderRadius: 10, padding: '12px 14px', color: 'var(--text)', fontSize: 14,
              }}
            />
            <button onClick={saveForward} style={{
              background: 'var(--accent)', color: '#000', borderRadius: 10,
              padding: '12px 20px', fontWeight: 700, fontSize: 13,
              transition: 'opacity 0.2s',
            }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.85'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}>
              Save
            </button>
          </div>
          {forwardTo && (
            <div style={{ marginTop: 10, fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>
              ✓ Forwarding to: {forwardTo}
            </div>
          )}
        </div>

        {/* Browser calling info */}
        <div style={{ background: 'var(--bg2)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: 'var(--r-xl)', padding: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--accent)' }}>⚡ How It Works</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['Browser Calling', 'Make & receive calls directly in this tab via Twilio Device SDK. No app needed.'],
              ['Tab-Persistent', 'Active calls continue even while navigating between Dashboard, History, and other tabs.'],
              ['Dual Ring', 'Incoming calls ring your browser AND your configured mobile number simultaneously.'],
              ['Auto Recording', 'All calls are recorded automatically and appear in the Recordings tab.'],
            ].map(([title, desc]) => (
              <div key={title} style={{ display: 'flex', gap: 10, padding: '10px 14px', background: 'var(--bg3)', borderRadius: 10 }}>
                <span style={{ color: 'var(--accent)', fontSize: 14, marginTop: 1, flexShrink: 0 }}>◈</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 3 }}>{title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.5 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TwiML config info */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10, color: 'var(--text2)' }}>Webhook Setup</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.7, fontFamily: 'var(--mono)' }}>
            Set your Twilio phone number webhook to:<br />
            <span style={{ color: 'var(--accent2)', wordBreak: 'break-all' }}>https://YOUR_BACKEND/voice/inbound</span>
          </div>
        </div>
      </div>
    </div>
  );
}
