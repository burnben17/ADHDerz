import { NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/client.js';

const LINKS = [
  { to: '/', label: 'בית', end: true },
  { to: '/feed', label: 'פיד' },
  { to: '/matches', label: 'התאמות' },
  { to: '/requests', label: 'בקשות' },
  { to: '/conversations', label: 'שיחות' },
  { to: '/goals', label: 'יעדים' },
  { to: '/stats', label: 'סטטיסטיקות' },
  { to: '/profile', label: 'פרופיל' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [points, setPoints] = useState(user?.points ?? 0);
  const [bump, setBump] = useState(false);
  const prevPointsRef = useRef(user?.points ?? 0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    function load() {
      api
        .get('/stats/me')
        .then((res) => {
          const next = res.data.points ?? 0;
          if (cancelled) return;
          if (next > prevPointsRef.current) {
            setBump(true);
            setTimeout(() => setBump(false), 500);
          }
          prevPointsRef.current = next;
          setPoints(next);
        })
        .catch(() => {});
    }

    load();
    // כדי שהתג יתעדכן גם כשהנקודות מתווספות בדף אחר, בלי לרענן את כל העמוד
    const interval = setInterval(load, 8000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [user]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <span className="brand">🧠 ADHDerz</span>
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            {link.label}
          </NavLink>
        ))}
        <div className="nav-spacer" />
        <span className={'points-badge' + (bump ? ' bump' : '')}>⭐ {points} נקודות</span>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
          התנתקות
        </button>
      </div>
    </nav>
  );
}
