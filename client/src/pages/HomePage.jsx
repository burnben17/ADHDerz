import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const TILES = [
  { to: '/feed', emoji: '📣', title: 'פיד', desc: 'שתפ/י הישגים ופרגנ/י לאחרים' },
  { to: '/matches', emoji: '🤝', title: 'התאמות', desc: 'מצא/י שותפ/ה ללמידה משותפת' },
  { to: '/requests', emoji: '📨', title: 'בקשות', desc: 'אשר/י או דחה/י בקשות התאמה' },
  { to: '/conversations', emoji: '💬', title: 'שיחות', desc: 'שיחה וטיימר פומודורו משותף' },
  { to: '/goals', emoji: '🎯', title: 'יעדים', desc: 'נהל/י יעדי למידה אישיים' },
  { to: '/stats', emoji: '📊', title: 'סטטיסטיקות', desc: 'נקודות, רצפים והתקדמות' },
  { to: '/profile', emoji: '⚙️', title: 'פרופיל', desc: 'תמונה, ביו, שעות למידה ותחומים' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [activeGoals, setActiveGoals] = useState(0);

  useEffect(() => {
    api.get('/stats/me').then((res) => setStats(res.data)).catch(() => {});
    api.get('/requests').then((res) => setPendingRequests(res.data.length)).catch(() => {});
    api.get('/goals?status=active').then((res) => setActiveGoals(res.data.length)).catch(() => {});
  }, []);

  return (
    <div className="container">
      <div className="page-header">
        <h1>שלום, {user?.fullName?.split(' ')[0] || ''} 👋</h1>
        <p>ברוך/ה הבא/ה ל-ADHDerz - קהילת למידה, יעדים ופרסים לצעירים עם ADHD.</p>
      </div>

      {stats && (
        <div className="dashboard-summary">
          <div className="summary-chip">
            <span className="flame">🔥</span> {stats.currentStreak} {stats.currentStreak === 1 ? 'יום' : 'ימים'} ברצף
          </div>
          <div className="summary-chip">⭐ {stats.points} נקודות</div>
          <div className="summary-chip">🎯 {activeGoals} יעדים פעילים</div>
          {pendingRequests > 0 && (
            <Link to="/requests" className="summary-chip accent">
              📨 {pendingRequests} בקשות ממתינות
            </Link>
          )}
        </div>
      )}

      <div className="grid">
        {TILES.map((t) => (
          <Link key={t.to} to={t.to} className="nav-tile">
            <span className="emoji">{t.emoji}</span>
            <span className="title">{t.title}</span>
            <span className="desc">{t.desc}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
