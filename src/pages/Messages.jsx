import React, { useState, useEffect, useCallback } from 'react';
import { getMessages, sendSMS } from '../utils/api';
import { formatDate, statusColor } from '../utils/helpers';

export default function Messages({ addToast }) {
  const [msgs, setMsgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [filter, setFilter] = useState('all');
  const [to, setTo] = useState('');
  const [body, setBody] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const data = await getMessages({ page: p, pageSize: 20 });
      setMsgs(data.messages || []);
      setHasNext(!!data.nextPage);
    } catch (e) {
      addToast('Failed to load messages: ' + e.message, 'error');
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(page); }, [page]);

  const send = async () => {
    if (!to.trim() || !body.trim()) { addToast('Fill in recipient and message', 'error'); return; }
    setSending(true);
    try {
      await sendSMS(to.trim(), body.trim());
      addToast('Message sent!', 'success');
      setBody('');
      load(0);
    } catch (e) {
      addToast('Send failed: ' + e.message, 'error');
    }
    setSending(false);
  };

  const filtered = msgs.filter(m => {
    if (filter === 'inbound') return m.direction === 'inbound';
    if (filter === 'outbound') return m.direction !== 'inbound';
    return true;
  });

  return (
    <div style={{ padding: '36px 40px', maxWidth: 900, animation: 'slideUp 0.3s ease' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 28 }}>Messages</h1>

      {/* Compose */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: 'var(--accent2)' }}>◻</span> New Message
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <input
            value={to} onChange={e => setTo(e.target.value)}
            placeholder="To: +1 (555) 000-0000"
            style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 10, padding: '12px 14px', color: 'var(--text)', fontSize: 14 }}
          />
          <button onClick={send} disabled={sending || !to || !body} style={{
            background: sending || !to || !body ? 'var(--bg4)' : 'var(--accent2)',
            color: sending || !to || !body ? 'var(--text3)' : '#000',
            borderRadius: 10, padding: '12px 24px', fontWeight: 700, fontSize: 14,
            transition: 'all 0.2s', whiteSpace: 'nowrap',
          }}>{sending ? 'Sending...' : 'Send SMS'}</button>
        </div>
        <textarea
          value={body} onChange={e => setBody(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && e.metaKey && send()}
          placeholder="Type your message... (⌘+Enter to send)"
          style={{
            width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)',
            borderRadius: 10, padding: '12px 14px', color: 'var(--text)', fontSize: 14,
            minHeight: 80, resize: 'vertical', lineHeight: 1.6,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'var(--text3)' }}>
          <span>{Math.ceil(body.length / 160)} segment{Math.ceil(body.length / 160) !== 1 ? 's' : ''}</span>
          <span style={{ color: body.length > 1600 ? 'var(--danger)' : 'var(--text3)' }}>{body.length}/1600</span>
        </div>
      </div>

      {/* Filter + refresh */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center' }}>
        {['all', 'inbound', 'outbound'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
            background: filter === f ? 'var(--bg4)' : 'var(--bg2)',
            border: filter === f ? '1px solid var(--border2)' : '1px solid var(--border)',
            color: filter === f ? 'var(--text)' : 'var(--text3)', textTransform: 'capitalize',
            transition: 'all 0.15s',
          }}>{f}</button>
        ))}
        <button onClick={() => load(page)} style={{ marginLeft: 'auto', padding: '8px 14px', borderRadius: 8, fontSize: 12, background: 'var(--bg2)', border: '1px solid var(--border)', color: 'var(--text2)' }}>
          ↻ Refresh
        </button>
      </div>

      {/* Message list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)', fontSize: 13 }}>Loading messages...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map((m, i) => (
            <div key={m.sid} onClick={() => setSelected(selected === m.sid ? null : m.sid)} style={{
              background: selected === m.sid ? 'var(--bg3)' : 'var(--bg2)',
              border: `1px solid ${selected === m.sid ? 'var(--border2)' : 'var(--border)'}`,
              borderRadius: 14, padding: '14px 18px',
              display: 'flex', gap: 14, alignItems: 'flex-start',
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseOver={e => { if (selected !== m.sid) e.currentTarget.style.background = 'var(--bg3)'; }}
            onMouseOut={e => { if (selected !== m.sid) e.currentTarget.style.background = 'var(--bg2)'; }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                background: m.direction === 'inbound' ? 'var(--accent2-dim)' : 'var(--accent-dim)',
                border: `1px solid ${m.direction === 'inbound' ? 'rgba(34,211,238,0.3)' : 'rgba(74,222,128,0.3)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                color: m.direction === 'inbound' ? 'var(--accent2)' : 'var(--accent)',
              }}>{m.direction === 'inbound' ? '↙' : '↗'}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{m.direction === 'inbound' ? m.from : m.to}</span>
                  <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>{formatDate(m.dateSent || m.dateCreated)}</span>
                </div>
                <div style={{
                  fontSize: 13, color: 'var(--text2)', lineHeight: 1.5,
                  overflow: selected === m.sid ? 'visible' : 'hidden',
                  textOverflow: selected === m.sid ? 'unset' : 'ellipsis',
                  whiteSpace: selected === m.sid ? 'normal' : 'nowrap',
                }}>{m.body}</div>
                <div style={{ marginTop: 6, display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: statusColor(m.status), fontFamily: 'var(--mono)' }}>{m.status}</span>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>{m.numSegments} seg</span>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)', fontSize: 13 }}>No messages found.</div>
          )}
        </div>
      )}

      {/* Pagination */}
      <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'center', alignItems: 'center' }}>
        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} style={{
          padding: '8px 18px', borderRadius: 8, fontSize: 12,
          background: page === 0 ? 'var(--bg3)' : 'var(--bg2)',
          border: '1px solid var(--border)', color: page === 0 ? 'var(--text3)' : 'var(--text2)',
        }}>← Prev</button>
        <span style={{ padding: '8px 14px', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>Page {page + 1}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={!hasNext} style={{
          padding: '8px 18px', borderRadius: 8, fontSize: 12,
          background: !hasNext ? 'var(--bg3)' : 'var(--bg2)',
          border: '1px solid var(--border)', color: !hasNext ? 'var(--text3)' : 'var(--text2)',
        }}>Next →</button>
      </div>
    </div>
  );
}
