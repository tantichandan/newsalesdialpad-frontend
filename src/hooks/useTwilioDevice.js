import { useState, useEffect, useRef, useCallback } from 'react';
import { Device } from '@twilio/voice-sdk';
import { getVoiceToken } from '../utils/api';

export default function useTwilioDevice({ onIncoming, onCallEnd, onReady, addToast }) {
  const [device, setDevice] = useState(null);
  const [deviceReady, setDeviceReady] = useState(false);
  const [activeCall, setActiveCall] = useState(null);
  const [callState, setCallState] = useState('idle'); // idle|ringing|in-progress|incoming
  const [callInfo, setCallInfo] = useState(null);
  const [muted, setMutedState] = useState(false);
  const [onHold, setOnHoldState] = useState(false);
  const timerRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const callRef = useRef(null);

  const startTimer = () => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
  };
  const stopTimer = () => { clearInterval(timerRef.current); setElapsed(0); };

  const initDevice = useCallback(async () => {
    try {
      const { token } = await getVoiceToken();
      const dev = new Device(token, {
        logLevel: 1,
        codecPreferences: ['opus', 'pcmu'],
        enableRingingState: true,
      });

      dev.on('ready', () => { setDeviceReady(true); onReady && onReady(); });
      dev.on('error', (err) => { console.error('Device error:', err); addToast('Device error: ' + err.message, 'error'); });
      dev.on('registered', () => setDeviceReady(true));
      dev.on('unregistered', () => setDeviceReady(false));

      dev.on('incoming', (call) => {
        callRef.current = call;
        setActiveCall(call);
        setCallState('incoming');
        const from = call.parameters.From || 'Unknown';
        setCallInfo({ from, to: call.parameters.To, direction: 'inbound' });
        onIncoming && onIncoming({ call, from });

        call.on('accept', () => { setCallState('in-progress'); startTimer(); });
        call.on('disconnect', () => { setCallState('idle'); setActiveCall(null); setCallInfo(null); stopTimer(); callRef.current = null; onCallEnd && onCallEnd(); });
        call.on('cancel', () => { setCallState('idle'); setActiveCall(null); setCallInfo(null); callRef.current = null; });
        call.on('reject', () => { setCallState('idle'); setActiveCall(null); setCallInfo(null); callRef.current = null; });
      });

      await dev.register();
      setDevice(dev);

      // Refresh token before expiry (55 min)
      setTimeout(() => refreshToken(dev), 55 * 60 * 1000);
    } catch (err) {
      console.error('Device init error:', err);
      addToast('Could not initialize voice device: ' + err.message, 'error');
    }
  }, []);

  const refreshToken = async (dev) => {
    try {
      const { token } = await getVoiceToken();
      dev.updateToken(token);
    } catch (e) { console.error('Token refresh failed:', e); }
  };

  useEffect(() => { initDevice(); return () => { if (device) device.destroy(); clearInterval(timerRef.current); }; }, []);

  const makeCall = useCallback(async (to, params = {}) => {
    if (!device) { addToast('Device not ready', 'error'); return null; }
    try {
      setCallState('ringing');
      setCallInfo({ to, direction: 'outbound' });
      const call = await device.connect({ params: { To: to, ...params } });
      callRef.current = call;
      setActiveCall(call);

      call.on('ringing', () => setCallState('ringing'));
      call.on('accept', () => { setCallState('in-progress'); startTimer(); });
      call.on('disconnect', () => { setCallState('idle'); setActiveCall(null); setCallInfo(null); stopTimer(); callRef.current = null; onCallEnd && onCallEnd(); });
      call.on('cancel', () => { setCallState('idle'); setActiveCall(null); setCallInfo(null); stopTimer(); callRef.current = null; });
      call.on('error', (err) => { addToast('Call error: ' + err.message, 'error'); setCallState('idle'); setActiveCall(null); stopTimer(); });

      return call;
    } catch (err) {
      setCallState('idle');
      addToast('Call failed: ' + err.message, 'error');
      return null;
    }
  }, [device]);

  const acceptCall = useCallback(() => {
    if (callRef.current) { callRef.current.accept(); setCallState('in-progress'); startTimer(); }
  }, []);

  const rejectCall = useCallback(() => {
    if (callRef.current) { callRef.current.reject(); setCallState('idle'); setActiveCall(null); setCallInfo(null); callRef.current = null; }
  }, []);

  const hangup = useCallback(() => {
    if (callRef.current) { callRef.current.disconnect(); }
    else if (device) { device.disconnectAll(); }
    setCallState('idle'); setActiveCall(null); setCallInfo(null); stopTimer(); setMutedState(false); setOnHoldState(false);
  }, [device]);

  const toggleMute = useCallback(() => {
    if (!callRef.current) return;
    const next = !muted;
    callRef.current.mute(next);
    setMutedState(next);
  }, [muted]);

  const sendDigit = useCallback((digit) => {
    if (callRef.current) callRef.current.sendDigits(digit);
  }, []);

  return { device, deviceReady, activeCall, callState, callInfo, elapsed, muted, onHold, makeCall, acceptCall, rejectCall, hangup, toggleMute, sendDigit, setOnHoldState };
}
