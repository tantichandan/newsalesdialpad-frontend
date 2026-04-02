import React, { useState, useEffect, useCallback } from 'react';
import { getCalls } from '../utils/api';
import { formatDate, formatDuration, statusColor, dirIcon, dirColor } from '../utils/helpers';

export default function CallHistory({ addToast }) {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const params = { page: p, pageSize: 20 };
      if (dateFrom) params.startTime = dateFrom;
      if (dateTo)   params.endTime = dateTo;
      const data = await getCalls(params);
      setCalls(data.calls || []);
      setHasNext(!!data.nextPage);
    } catch (e) {
      addToast('Failed to load calls: ' + e.message, 'error');
    }
    setLoading(false);
  }, [dateFrom, dateTo]);

  useEffect(() => { load(page); }, [page]);

  const applyFilter = () => { setPage(0); load(0); };

  const filtered = calls.filter(c => {
    if (filter === 'inbound' && c.direction !== 'inbound') return false;
    if (filter === 'outbound' && c.direction === 'inbound') return false;
    if (filter === 'missed' && c.status !== 'no-answer' && c.status !== 'busy') return false;
    if (filter === 'completed' && c.status !== 'completed') return false;
    if (search && !(c.from || '').includes(search) && !(c.to || '').includes(search)) return false;
    return true;
  });

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, animation: 'slideUp 0.3s ease' }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 28 }}>Call History</h1>

      {/* Filters */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by number..."
            style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 9, padding: '9px 14px', color: 'var(--text)', fontSize: 13, width: 200 }}
          />
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 9, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }} />
          <span style={{ color: 'var(--text3)', fontSize: 12 }}>→</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 9, padding: '9px 12px', color: 'var(--text)', fontSize: 13 }} />
          <button onClick={applyFilter} style={{
            padding: '9px 20px', borderRadius: 9, fontSize: 13, fontWeight: 600,
            background: 'var(--accent)', color: '#000',
          }}>Apply</button>
          <button onClick={() => { setDateFrom(''); setDateTo(''); setSearch(''); setFilter('all'); load(0); }} style={{
            padding: '9px 16px', borderRadius: 9, fontSize: 13,
            background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)',
          }}>Clear</button>
          <button onClick={() => load(page)} style={{ marginLeft: 'auto', padding: '9px 16px', borderRadius: 9, fontSize: 13, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)' }}>
            ↻ Refresh
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          {['all', 'inbound', 'outbound', 'completed', 'missed'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '6px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500,
              background: filter === f ? 'var(--bg4)' : 'transparent',
              border: filter === f ? '1px solid var(--border2)' : '1px solid transparent',
              color: filter === f ? 'var(--text)' : 'var(--text3)', textTransform: 'capitalize',
              transition: 'all 0.15s',
            }}>{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text3)', fontSize: 13 }}>
          <div style={{ width: 32, height: 32, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          Loading call history...
        </div>
      ) : (
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-xl)', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{
            display: 'grid', gridTemplateColumns: '36px 1fr 1fr 120px 90px 110px',
            padding: '10px 20px', borderBottom: '1px solid var(--border)',
            fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)',
            textTransform: 'uppercase', letterSpacing: '1px', gap: 8,
          }}>
            <span></span>
            <span>From</span>
            <span>To</span>
            <span>Status</span>
            <span>Duration</span>
            <span>Date</span>
          </div>

          {filtered.map((c, i) => (
            <React.Fragment key={c.sid}>
              <div
                onClick={() => setExpanded(expanded === c.sid ? null : c.sid)}
                style={{
                  display: 'grid', gridTemplateColumns: '36px 1fr 1fr 120px 90px 110px',
                  padding: '13px 20px', gap: 8,
                  borderBottom: i < filtered.length - 1 || expanded === c.sid ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer', alignItems: 'center',
                  background: expanded === c.sid ? 'var(--bg3)' : 'transparent',
                  transition: 'background 0.1s',
                }}
                onMouseOver={e => { if (expanded !== c.sid) e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; }}
                onMouseOut={e => { if (expanded !== c.sid) e.currentTarget.style.background = 'transparent'; }}>

                <div style={{
                  width: 28, height: 28, borderRadius: 7, fontSize: 12,
                  background: `rgba(${c.direction === 'inbound' ? '34,211,238' : '74,222,128'}, 0.1)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: dirColor(c.direction),
                }}>{dirIcon(c.direction)}</div>

                <span style={{ fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.from || '—'}
                </span>
                <span style={{ fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.to || '—'}
                </span>
                <span style={{ fontSize: 11, color: statusColor(c.status), fontFamily: 'var(--mono)' }}>{c.status}</span>
                <span style={{ fontSize: 12, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{formatDuration(c.duration)}</span>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{formatDate(c.dateCreated)}</span>
              </div>

              {/* Expanded detail */}
              {expanded === c.sid && (
                <div style={{
                  padding: '14px 20px 14px 64px',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                  background: 'var(--bg3)', animation: 'fadeIn 0.2s ease',
                }}>
                  <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                    {[
                      ['Call SID', c.sid],
                      ['Direction', c.direction],
                      ['Price', c.price ? `${c.price} ${c.priceUnit}` : 'N/A'],
                      ['Updated', formatDate(c.dateUpdated)],
                    ].map(([label, val]) => (
                      <div key={label}>
                        <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '1px', marginBottom: 3 }}>{label.toUpperCase()}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}

          {filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text3)', fontSize: 13 }}>
              No calls match your current filters.
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'center', alignItems: 'center' }}>
        <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} style={{
          padding: '8px 18px', borderRadius: 8, fontSize: 12,
          background: 'var(--bg2)', border: '1px solid var(--border)',
          color: page === 0 ? 'var(--text3)' : 'var(--text2)',
        }}>← Prev</button>
        <span style={{ padding: '8px 14px', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>Page {page + 1}</span>
        <button onClick={() => setPage(p => p + 1)} disabled={!hasNext} style={{
          padding: '8px 18px', borderRadius: 8, fontSize: 12,
          background: 'var(--bg2)', border: '1px solid var(--border)',
          color: !hasNext ? 'var(--text3)' : 'var(--text2)',
        }}>Next →</button>
      </div>
    </div>
  );
}
