const BASE = process.env.REACT_APP_API_URL || '';

function getToken() {
  return sessionStorage.getItem('sd_token') || '';
}

async function api(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': getToken(),
      ...(opts.headers || {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const authLogin = (password) =>
  api('/auth/login', { method: 'POST', body: { password } });

export const getVoiceToken = () => api('/token');
export const getStats = () => api('/stats');

export const getCalls = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api(`/calls${qs ? '?' + qs : ''}`);
};
export const makeCall = (to, forwardTo) =>
  api('/calls/make', { method: 'POST', body: { to, forwardTo } });
export const endCall = (sid) =>
  api(`/calls/${sid}/end`, { method: 'POST' });

export const getMessages = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api(`/messages${qs ? '?' + qs : ''}`);
};
export const sendSMS = (to, body) =>
  api('/messages/send', { method: 'POST', body: { to, body } });

export const getRecordings = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return api(`/recordings${qs ? '?' + qs : ''}`);
};

export const recordingAudioUrl = (sid) =>
  `${BASE}/recordings/${sid}/audio?token=${getToken()}`;
