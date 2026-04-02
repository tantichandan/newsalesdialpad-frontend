export function formatDuration(s) {
  if (!s && s !== 0) return '—';
  s = parseInt(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  return `${m}:${String(sec).padStart(2,'0')}`;
}

export function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatDateFull(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function statusColor(s) {
  if (!s) return 'var(--text3)';
  if (s === 'completed' || s === 'delivered') return 'var(--accent)';
  if (s === 'in-progress' || s === 'ringing') return 'var(--accent2)';
  if (s === 'busy' || s === 'no-answer' || s === 'undelivered') return 'var(--accent3)';
  if (s === 'failed' || s === 'canceled') return 'var(--danger)';
  if (s === 'sent' || s === 'queued') return 'var(--text2)';
  return 'var(--text3)';
}

export function dirIcon(dir) {
  if (dir === 'inbound') return '↙';
  if (dir === 'outbound-dial' || dir === 'outbound-api' || dir === 'outbound') return '↗';
  return '↔';
}

export function dirColor(dir) {
  if (dir === 'inbound') return 'var(--accent2)';
  return 'var(--accent)';
}

export function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}
