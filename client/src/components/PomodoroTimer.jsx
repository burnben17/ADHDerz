import { useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import { useNotify } from '../hooks/useNotify.js';
import Celebration from './Celebration.jsx';

function formatRemaining(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(total / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function PomodoroTimer({ conversationId }) {
  const [session, setSession] = useState(null);
  const [duration, setDuration] = useState(25);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [celebration, setCelebration] = useState(null);
  const [notice, setNotice] = useState('');
  const finishedRef = useRef(false);
  const notify = useNotify();

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const res = await api.get(`/study-sessions/active/${conversationId}`);
        if (!cancelled) setSession(res.data);
      } catch {
        // מתעלמים - ננסה שוב בפעימה הבאה
      }
    }
    poll();
    const interval = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [conversationId]);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const remainingMs = session ? new Date(session.endsAtPlanned).getTime() - now : 0;

  useEffect(() => {
    if (session && remainingMs <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      api
        .post(`/study-sessions/${session._id}/finish`)
        .then((res) => {
          setSession(null);
          const mins = res.data.session?.durationMinutes;
          setCelebration({ text: `הסשן הושלם! 🎉 +10 נקודות ו-${mins} דקות ריכוז`, id: Date.now() });
          notify('🎉 הסשן הושלם!', { body: 'זכית בנקודות על ריכוז מוצלח' });
        })
        .catch(() => {})
        .finally(() => {
          finishedRef.current = false;
        });
    }
  }, [remainingMs, session, notify]);

  async function start() {
    setBusy(true);
    setNotice('');
    try {
      const res = await api.post('/study-sessions/start', { conversationId, durationMinutes: duration });
      setSession(res.data.session);
    } finally {
      setBusy(false);
    }
  }

  async function stopNow() {
    if (!session) return;
    setBusy(true);
    try {
      const res = await api.post(`/study-sessions/${session._id}/finish`);
      setSession(null);
      if (res.data.session?.completedNow) {
        const mins = res.data.session?.durationMinutes;
        setCelebration({ text: `הסשן הושלם! 🎉 +10 נקודות ו-${mins} דקות ריכוז`, id: Date.now() });
      } else {
        setNotice('הסשן הסתיים מוקדם - לא ניתנו נקודות הפעם. רק סשן שהושלם במלואו מזכה בנקודות ובדקות ריכוז.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card pomodoro-timer">
      <h3>⏱️ טיימר פומודורו</h3>
      {notice && <p className="form-hint" style={{ marginTop: 0 }}>{notice}</p>}
      {session ? (
        <>
          <div className="pomodoro-clock">{formatRemaining(remainingMs)}</div>
          <p className="muted">סשן משותף פעיל - {session.durationMinutes} דקות</p>
          <button className="btn btn-danger btn-sm" onClick={stopNow} disabled={busy}>
            סיום מוקדם
          </button>
        </>
      ) : (
        <>
          <div className="field" style={{ maxWidth: 180, margin: '0 auto 14px' }}>
            <label htmlFor="duration">משך (דקות)</label>
            <select id="duration" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
              <option value={1}>1 (להדגמה)</option>
              {[15, 25, 30, 45, 60].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={start} disabled={busy}>
            {busy ? 'מתחיל...' : 'התחלת סשן משותף'}
          </button>
        </>
      )}

      <Celebration celebration={celebration} />
    </div>
  );
}
