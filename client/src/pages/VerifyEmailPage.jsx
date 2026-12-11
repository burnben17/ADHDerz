import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { user, setUser } = useAuth();
  const [status, setStatus] = useState('checking'); // checking | success | error
  const [message, setMessage] = useState('');
  // StrictMode מריץ את ה-useEffect פעמיים ב-dev, והטוקן חד-פעמי - בלי זה הקריאה השנייה הייתה נכשלת
  const triedTokenRef = useRef(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('קישור האימות חסר או לא תקין.');
      return;
    }
    if (triedTokenRef.current === token) return;
    triedTokenRef.current = token;

    api
      .get(`/auth/verify-email/${token}`)
      .then(() => {
        setStatus('success');
        if (user) setUser((prev) => ({ ...prev, emailVerified: true }));
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'הקישור אינו תקין או שפג תוקפו.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="auth-page">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <div className="auth-logo">{status === 'success' ? '✅' : status === 'error' ? '⚠️' : '⏳'}</div>
        <h1>אימות אימייל</h1>

        {status === 'checking' && <p className="muted">מאמת את הכתובת שלך...</p>}
        {status === 'success' && <p>כתובת האימייל אומתה בהצלחה! 🎉</p>}
        {status === 'error' && <p className="form-error">{message}</p>}

        <Link className="btn btn-primary" to="/" style={{ marginTop: 14, display: 'inline-flex' }}>
          חזרה ל-ADHDerz
        </Link>
      </div>
    </div>
  );
}
