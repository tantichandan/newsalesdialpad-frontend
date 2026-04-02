import React, { useState, useEffect } from 'react';
import { getStats } from '../utils/api';
import { formatDuration, formatDate, statusColor, dirIcon, dirColor, formatDateFull } from '../utils/helpers';

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 'var(--r-xl)', padding: '22px 24px',
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '1px', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-1.5px', color: accent || 'var(--text)', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--text3)' }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard({ addToast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(() => addToast('Could not load stats', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 32, height: 32, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <span style={{ color: 'var(--text3)', fontSize: 13, fontFamily: 'var(--mono)' }}>Loading dashboard...</span>
    </div>
  );

  const c = stats?.calls || {};
  const m = stats?.messages || {};
  const r = stats?.recordings || {};
  const answerRate = c.total > 0 ? Math.round((c.completed / c.total) * 100) : 0;

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, animation: 'slideUp 0.3s ease' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 6 }}>Dashboard</h1>
        <p style={{ fontSize: 13, color: 'var(--text3)' }}>{formatDateFull(new Date())}</p>
      </div>

      {/* Stat grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Calls" value={c.total ?? '—'} sub="Last 20 fetched" />
        <StatCard label="Completed" value={c.completed ?? '—'} sub={`${answerRate}% answer rate`} accent="var(--accent)" />
        <StatCard label="Inbound" value={c.inbound ?? '—'} sub="Received" accent="var(--accent2)" />
        <StatCard label="Talk Time" value={formatDuration(c.totalDuration)} sub="Total duration" accent="var(--accent3)" />
      </div>

      {/* Second row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard label="SMS Sent" value={m.outbound ?? '—'} sub="Outbound messages" />
        <StatCard label="SMS Received" value={m.inbound ?? '—'} sub="Inbound messages" />
        <StatCard label="Recordings" value={r.total ?? '—'} sub="Stored recordings" />
      </div>

      {/* Recent calls + quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16 }}>
        {/* Recent calls */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '24px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Recent Calls
            <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>LAST 8</span>
          </div>
          {(!stats?.recentCalls || stats.recentCalls.length === 0) && (
            <div style={{ color: 'var(--text3)', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>No call history yet.</div>
          )}
          {(stats?.recentCalls || []).map((c, i, arr) => (
            <div key={c.sid} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 0',
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{
                width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                background: `rgba(${c.direction === 'inbound' ? '34,211,238' : '74,222,128'}, 0.1)`,
                border: `1px solid rgba(${c.direction === 'inbound' ? '34,211,238' : '74,222,128'}, 0.25)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, color: dirColor(c.direction),
              }}>{dirIcon(c.direction)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.direction === 'inbound' ? c.from : c.to}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', marginTop: 2 }}>{formatDate(c.dateCreated)}</div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 11, color: statusColor(c.status), fontFamily: 'var(--mono)', marginBottom: 2 }}>{c.status}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{formatDuration(c.duration)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick stats panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '24px', flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Call Breakdown</div>
            {[
              { label: 'Failed / Missed', value: c.failed ?? 0, color: 'var(--danger)' },
              { label: 'Outbound', value: (c.total ?? 0) - (c.inbound ?? 0), color: 'var(--accent)' },
              { label: 'Inbound', value: c.inbound ?? 0, color: 'var(--accent2)' },
            ].map(row => (
              <div key={row.label} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 12 }}>
                  <span style={{ color: 'var(--text2)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: row.color }}>{row.value}</span>
                </div>
                <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 2, background: row.color,
                    width: `${c.total > 0 ? Math.round((row.value / c.total) * 100) : 0}%`,
                    transition: 'width 1s ease',
                  }} />
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '20px 24px' }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Phone Line</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--accent)', letterSpacing: '1px', marginBottom: 8 }}>+1 (774) 470-3960</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
              Twilio Voice · SMS enabled · Recording on
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
