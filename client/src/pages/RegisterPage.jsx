import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');
    if (password.length < 6) {
      setError('הסיסמה חייבת להכיל לפחות 6 תווים');
      return;
    }
    submittingRef.current = true;
    setBusy(true);
    try {
      await register(fullName, email, password);
      navigate('/profile', { state: { firstTime: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'שגיאה בהרשמה. נסה/י שוב.');
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="auth-logo">🧠</div>
        <h1 style={{ textAlign: 'center' }}>ADHDerz</h1>
        <p className="muted" style={{ textAlign: 'center', marginBottom: 20 }}>
          יצירת חשבון חדש
        </p>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="fullName">שם מלא</label>
            <input
              id="fullName"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="email">אימייל</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="password">סיסמה</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'יוצר/ת חשבון...' : 'הרשמה'}
          </button>
        </form>

        <div className="auth-switch">
          כבר יש לך חשבון? <Link to="/login">להתחברות</Link>
        </div>
      </div>
    </div>
  );
}
