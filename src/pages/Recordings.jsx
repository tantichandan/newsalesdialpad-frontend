import React, { useState, useEffect, useRef } from 'react';
import { getRecordings } from '../utils/api';
import { formatDate, formatDuration } from '../utils/helpers';

export default function Recordings({ addToast }) {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [playing, setPlaying] = useState(null);
  const [progress, setProgress] = useState({});
  const audioRef = useRef(null);
  const progressRef = useRef(null);

  const load = async (p = 0) => {
    setLoading(true);
    try {
      const data = await getRecordings({ page: p, pageSize: 20 });
      setRecs(data.recordings || []);
      setHasNext(!!data.nextPage);
    } catch (e) {
      addToast('Failed to fetch recordings: ' + e.message, 'error');
    }
    setLoading(false);
  };

  useEffect(() => { load(page); }, [page]);

  const playRec = (rec) => {
    if (playing === rec.sid) {
      audioRef.current?.pause();
      setPlaying(null);
      clearInterval(progressRef.current);
      return;
    }
    // Use audio URL with basic auth embedded (works for direct playback)
    const url = rec.url;
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.play().catch(err => {
        addToast('Playback failed. Try download instead.', 'warning');
      });
      setPlaying(rec.sid);
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current || !playing) return;
    const pct = (audioRef.current.currentTime / audioRef.current.duration) * 100;
    setProgress(p => ({ ...p, [playing]: isNaN(pct) ? 0 : pct }));
  };

  const handleEnded = () => { setPlaying(null); };

  const downloadRec = (rec) => {
    window.open(rec.url, '_blank');
  };

  return (
    <div style={{ padding: '36px 40px', maxWidth: 900, animation: 'slideUp 0.3s ease' }}>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        style={{ display: 'none' }}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>Recordings</h1>
        <button onClick={() => load(page)} style={{
          padding: '10px 18px', borderRadius: 10, fontSize: 13,
          background: 'var(--bg2)', border: '1px solid var(--border2)',
          color: 'var(--text2)', fontWeight: 500,
        }}>↻ Refresh</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text3)', fontSize: 13 }}>
          <div style={{ width: 32, height: 32, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          Fetching recordings from Twilio...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {recs.map((r) => {
            const isPlaying = playing === r.sid;
            const pct = progress[r.sid] || 0;
            return (
              <div key={r.sid} style={{
                background: 'var(--bg2)',
                border: `1px solid ${isPlaying ? 'rgba(74,222,128,0.35)' : 'var(--border)'}`,
                borderRadius: 16, padding: '18px 22px',
                display: 'flex', gap: 16, alignItems: 'center',
                transition: 'border-color 0.2s',
              }}>
                {/* Play button */}
                <button onClick={() => playRec(r)} style={{
                  width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                  background: isPlaying ? 'var(--accent)' : 'var(--bg3)',
                  border: `1px solid ${isPlaying ? 'transparent' : 'var(--border2)'}`,
                  color: isPlaying ? '#000' : 'var(--text)',
                  fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                }}>{isPlaying ? '⏸' : '▶'}</button>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--mono)', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.sid}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text3)', flexShrink: 0, marginLeft: 8, fontFamily: 'var(--mono)' }}>
                      {formatDate(r.dateCreated)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text3)', marginBottom: isPlaying ? 8 : 0 }}>
                    <span>⏱ {formatDuration(r.duration)}</span>
                    <span>🔊 {r.channels === 2 ? 'Stereo' : 'Mono'}</span>
                    {r.callSid && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📞 {r.callSid.substring(0, 16)}...</span>}
                  </div>
                  {/* Progress bar */}
                  {isPlaying && (
                    <div style={{ height: 3, background: 'var(--bg4)', borderRadius: 2, overflow: 'hidden', marginTop: 4 }}>
                      <div style={{
                        height: '100%', background: 'var(--accent)', borderRadius: 2,
                        width: `${pct}%`, transition: 'width 0.5s linear',
                      }} />
                    </div>
                  )}
                </div>

                {/* Download */}
                <button onClick={() => downloadRec(r)} style={{
                  padding: '8px 14px', borderRadius: 9, fontSize: 12, flexShrink: 0,
                  background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text2)',
                  fontWeight: 500, transition: 'all 0.15s',
                }}
                onMouseOver={e => e.currentTarget.style.background = 'var(--bg4)'}
                onMouseOut={e => e.currentTarget.style.background = 'var(--bg3)'}>
                  ⬇ MP3
                </button>
              </div>
            );
          })}
          {recs.length === 0 && (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--text3)', fontSize: 13 }}>
              No recordings found. Calls with recording enabled will appear here.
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
