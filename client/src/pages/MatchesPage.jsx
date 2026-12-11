import { useEffect, useState } from 'react';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';

export default function MatchesPage() {
  const [matches, setMatches] = useState(null);
  const [sentIds, setSentIds] = useState(new Set());
  const [error, setError] = useState('');

  async function load() {
    try {
      const [matchesRes, sentRes] = await Promise.all([
        api.get('/auth/matches'),
        api.get('/requests/sent'),
      ]);
      setMatches(matchesRes.data);
      setSentIds(new Set(sentRes.data.map((r) => r.toUserId?._id || r.toUserId)));
    } catch (err) {
      setError('שגיאה בטעינת ההתאמות');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function sendRequest(userId) {
    setError('');
    setSentIds((prev) => new Set(prev).add(userId));
    try {
      await api.post(`/requests/${userId}`);
    } catch (err) {
      // אם נכשל, מחזירים את הכפתור למצב פעיל ומציגים את הסיבה
      setSentIds((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
      setError(err.response?.data?.message || 'שליחת הבקשה נכשלה. נסה/י שוב.');
    }
  }

  if (!matches) return <Loader />;

  return (
    <div className="container">
      <div className="page-header">
        <h1>התאמות</h1>
        <p>משתמשים שהתחומים שהם יודעים תואמים למה שאת/ה צריכ/ה ללמוד - ולהפך.</p>
      </div>

      {error && <div className="form-error">{error}</div>}

      {matches.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">🔎</span>
          <p>עדיין לא נמצאו התאמות.</p>
          <p className="muted">
            ודא/י שמילאת תחומים ב<strong>פרופיל</strong> - גם מה שאת/ה יודע/ת וגם מה שאת/ה צריכ/ה ללמוד.
          </p>
        </div>
      ) : (
        <div className="list">
          {matches.map((m) => (
            <div key={m._id} className="card row-between">
              <div>
                <h3 style={{ marginBottom: 4 }}>{m.fullName}</h3>
                <p className="muted" style={{ marginBottom: 8 }}>{m.email}</p>
                <div className="row-actions">
                  {(m.canHelpTags || []).map((t) => (
                    <span key={t} className="tag-chip">{t}</span>
                  ))}
                  {(m.needHelpTags || []).map((t) => (
                    <span key={t} className="tag-chip accent">{t}</span>
                  ))}
                </div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                disabled={sentIds.has(m._id)}
                onClick={() => sendRequest(m._id)}
              >
                {sentIds.has(m._id) ? 'בקשה נשלחה ✓' : 'שליחת בקשת התאמה'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
