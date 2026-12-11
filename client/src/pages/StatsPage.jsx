import { useEffect, useState } from 'react';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';

export default function StatsPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/stats/me').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <Loader />;

  const tiles = [
    { label: 'נקודות', value: stats.points, emoji: '⭐' },
    { label: 'סשני פומודורו שהושלמו', value: stats.completedSessions, emoji: '⏱️' },
    { label: 'דקות ריכוז מצטברות', value: stats.completedMinutes, emoji: '🧠' },
    { label: 'יעדים שהושלמו', value: stats.completedGoals, emoji: '🎯' },
    { label: 'רצף פעילות נוכחי (ימים)', value: stats.currentStreak, emoji: '🔥' },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <h1>הסטטיסטיקות שלי</h1>
        <p>ההתקדמות שלך במקום אחד - כל מה שהושג עד עכשיו.</p>
      </div>

      <div className="grid">
        {tiles.map((t) => (
          <div key={t.label} className="stat-tile">
            <div style={{ fontSize: '1.4rem' }}>{t.emoji}</div>
            <div className="value">{t.value}</div>
            <div className="label">{t.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
