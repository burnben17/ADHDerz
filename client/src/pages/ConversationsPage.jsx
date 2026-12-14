import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ConversationsPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState(null);

  useEffect(() => {
    api.get('/conversations').then((res) => setConversations(res.data));
  }, []);

  if (!conversations) return <Loader />;

  return (
    <div className="container">
      <div className="page-header">
        <h1>שיחות</h1>
        <p>כל השיחות שנפתחו לך לאחר אישור התאמה. 🔥 סופר ימים ברצף שבהם שניכם כתבתם.</p>
      </div>

      {conversations.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">💬</span>
          <p>אין לך עדיין שיחות פעילות.</p>
          <p className="muted">אשר/י בקשת התאמה כדי לפתוח שיחה חדשה.</p>
        </div>
      ) : (
        <div className="list">
          {conversations.map((c) => {
            const other = (c.participants || []).find((p) => p._id !== user.id) || c.participants?.[0];
            return (
              <Link key={c._id} to={`/conversations/${c._id}`} className="card row-between">
                <div>
                  <h3 style={{ marginBottom: 4 }}>{other?.fullName || 'שיחה'}</h3>
                  <p className="muted">{other?.email}</p>
                  {c.streak > 0 && (
                    <div className="streak-badge">
                      <span className="flame">🔥</span>
                      {c.streak} {c.streak === 1 ? 'יום' : 'ימים'} ברצף
                      {!c.streakDoneToday && ' - כתבו היום כדי לשמור עליו'}
                    </div>
                  )}
                </div>
                <span className="btn btn-secondary btn-sm">פתיחת שיחה</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
