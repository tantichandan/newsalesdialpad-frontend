import React, { useState, useEffect } from 'react';
import './index.css';

import LockScreen from './components/LockScreen';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import IncomingCallBanner from './components/IncomingCallBanner';

import Dashboard from './pages/Dashboard';
import Dialer from './pages/Dialer';
import Messages from './pages/Messages';
import Recordings from './pages/Recordings';
import CallHistory from './pages/CallHistory';

import useTwilioDevice from './hooks/useTwilioDevice';
import useToast from './hooks/useToast';

export default function App() {
  const [authed, setAuthed] = useState(() => !!sessionStorage.getItem('sd_token'));
  const [tab, setTab] = useState('dashboard');
  const { toasts, addToast } = useToast();

  const twilioDevice = useTwilioDevice({
    onIncoming: ({ from }) => {
      addToast(`Incoming call from ${from}`, 'info', 30000);
    },
    onCallEnd: () => {
      addToast('Call ended', 'info');
    },
    onReady: () => {
      addToast('Voice device ready', 'success');
    },
    addToast,
  });

  const { callState, callInfo, elapsed, acceptCall, rejectCall, deviceReady } = twilioDevice;

  // Request notification permission on load
  useEffect(() => {
    if (authed && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [authed]);

  if (!authed) {
    return (
      <>
        <LockScreen onUnlock={() => setAuthed(true)} />
        <Toast toasts={toasts} />
      </>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        tab={tab}
        setTab={setTab}
        callState={callState}
        elapsed={elapsed}
        deviceReady={deviceReady}
      />

      <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {tab === 'dashboard'   && <Dashboard addToast={addToast} />}
        {tab === 'dialer'      && <Dialer twilioDevice={twilioDevice} addToast={addToast} />}
        {tab === 'messages'    && <Messages addToast={addToast} />}
        {tab === 'recordings'  && <Recordings addToast={addToast} />}
        {tab === 'history'     && <CallHistory addToast={addToast} />}
      </main>

      {/* Incoming call overlay — appears on top regardless of which tab is active */}
      {callState === 'incoming' && callInfo && (
        <IncomingCallBanner
          callInfo={callInfo}
          onAccept={() => { acceptCall(); setTab('dialer'); }}
          onReject={rejectCall}
        />
      )}

      <Toast toasts={toasts} />
    </div>
  );
}
