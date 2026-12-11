import { useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (!user || user.emailVerified) return null;

  async function resend() {
    setSending(true);
    setSent(false);
    try {
      await api.post('/auth/resend-verification');
      setSent(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      style={{
        background: 'var(--accent-soft)',
        color: '#a85a00',
        padding: '10px 20px',
        textAlign: 'center',
        fontSize: '0.9rem',
        fontWeight: 600,
      }}
    >
      📧 שלחנו לך מייל אימות ל-{user.email}. לחצ/י על הקישור בו כדי לאמת את החשבון.{' '}
      {sent ? (
        <span>נשלח שוב ✓</span>
      ) : (
        <button
          className="btn btn-ghost btn-sm"
          style={{ color: 'inherit', textDecoration: 'underline', padding: '2px 6px' }}
          onClick={resend}
          disabled={sending}
        >
          {sending ? 'שולח...' : 'שליחה חוזרת'}
        </button>
      )}
    </div>
  );
}
