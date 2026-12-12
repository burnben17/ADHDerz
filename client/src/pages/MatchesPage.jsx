import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import Avatar from '../components/Avatar.jsx';
import { studyTimeLabel } from '../utils/profile.js';

export default function MatchesPage() {
  const { user } = useAuth();
  const myTimes = user?.studyTimes || [];
  const [onlySharedTimes, setOnlySharedTimes] = useState(false);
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

  // השרת כבר מחזיר את ההתאמות ממוינות: קודם מי שיש איתו שעות למידה משותפות
  const visible = onlySharedTimes ? matches.filter((m) => m.sharedStudyTimes?.length > 0) : matches;

  return (
    <div className="container">
      <div className="page-header">
        <h1>התאמות</h1>
        <p>משתמשים שהתחומים שהם יודעים תואמים למה שאת/ה צריכ/ה ללמוד - ולהפך. מי שלומד/ת באותן שעות כמוך מופיע/ה ראשון/ה.</p>
      </div>

      {error && <div className="form-error">{error}</div>}

      {matches.length > 0 && (
        <div className="matches-toolbar">
          {myTimes.length === 0 ? (
            <span className="muted">
              🕒 עוד לא בחרת שעות למידה. <Link to="/profile">הוספה בפרופיל</Link> תעזור לנו להתאים לך שותפים שלומדים באותן שעות.
            </span>
          ) : (
            <label className="toggle-row">
              <input type="checkbox" checked={onlySharedTimes} onChange={(e) => setOnlySharedTimes(e.target.checked)} />
              רק שותפים שלומדים באותן שעות כמוני
            </label>
          )}
        </div>
      )}

      {matches.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">🔎</span>
          <p>עדיין לא נמצאו התאמות.</p>
          <p className="muted">
            ודא/י שמילאת תחומים ב<strong>פרופיל</strong> - גם מה שאת/ה יודע/ת וגם מה שאת/ה צריכ/ה ללמוד.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">🕒</span>
          <p>אין כרגע התאמות עם שעות למידה משותפות.</p>
          <p className="muted">אפשר לבטל את הסינון כדי לראות את כל ההתאמות.</p>
        </div>
      ) : (
        <div className="list">
          {visible.map((m) => (
            <div key={m._id} className="card row-between match-card">
              <div className="match-main">
                <Link to={`/users/${m._id}`} className="match-person">
                  <Avatar src={m.avatarUrl} name={m.fullName} size={56} />
                  <div>
                    <h3 style={{ marginBottom: 2 }}>{m.fullName}</h3>
                    <span className="muted">⭐ {m.points ?? 0} כוכבים</span>
                  </div>
                </Link>
                {m.bio && <p className="match-bio">{m.bio}</p>}
                <div className="match-times">
                  {m.sharedStudyTimes?.length > 0 ? (
                    <span className="time-chip shared">
                      🕒 לומדים יחד ב{m.sharedStudyTimes.map(studyTimeLabel).join(', ')}
                    </span>
                  ) : (
                    <span className="muted" style={{ fontSize: '0.85rem' }}>
                      🕒 {m.studyTimes?.length ? 'אין שעות למידה משותפות' : 'לא ציין/ה שעות למידה'}
                    </span>
                  )}
                </div>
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
