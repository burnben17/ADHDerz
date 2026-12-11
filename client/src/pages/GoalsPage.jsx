import { useEffect, useState } from 'react';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';
import Celebration from '../components/Celebration.jsx';

const POINTS_OPTIONS = [
  { value: 5, label: '5 - קליל ⭐' },
  { value: 15, label: '15 - רגיל ⭐⭐' },
  { value: 30, label: '30 - מאתגר ⭐⭐⭐' },
  { value: 50, label: '50 - קשה מאוד 🔥' },
];

export default function GoalsPage() {
  const [goals, setGoals] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [points, setPoints] = useState(15);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState('all');
  const [celebration, setCelebration] = useState(null);

  async function load() {
    const res = await api.get('/goals');
    setGoals(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await api.post('/goals', { title, description, dueDate: dueDate || undefined, points });
      setTitle('');
      setDescription('');
      setDueDate('');
      setPoints(15);
      await load();
    } finally {
      setCreating(false);
    }
  }

  async function toggleDone(goal) {
    const markingDone = goal.status !== 'done';
    const res = await api.put(`/goals/${goal._id}`, {
      status: markingDone ? 'done' : 'active',
    });
    setGoals((prev) => prev.map((g) => (g._id === goal._id ? res.data : g)));
    if (markingDone) {
      setCelebration({ text: `כל הכבוד! השלמת יעד ⭐ +${goal.points ?? 15} נקודות`, id: Date.now() });
    }
  }

  async function remove(id) {
    await api.delete(`/goals/${id}`);
    setGoals((prev) => prev.filter((g) => g._id !== id));
  }

  if (!goals) return <Loader />;

  const visible = goals.filter((g) => filter === 'all' || g.status === filter);

  return (
    <div className="container">
      <div className="page-header">
        <h1>יעדים אישיים</h1>
        <p>פרקו את המשימות שלכם ליעדים ברורים - וקבלו נקודות על כל השלמה 🎯</p>
      </div>

      <form className="card" onSubmit={handleCreate}>
        <div className="field">
          <label htmlFor="title">יעד חדש</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="לדוגמה: להשלים 3 פרקים בחשבון"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="description">תיאור (אופציונלי)</label>
          <textarea
            id="description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="field" style={{ maxWidth: 220 }}>
          <label htmlFor="dueDate">תאריך יעד (אופציונלי)</label>
          <input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="field" style={{ maxWidth: 220 }}>
          <label htmlFor="points">רמת קושי / נקודות</label>
          <select id="points" value={points} onChange={(e) => setPoints(Number(e.target.value))}>
            {POINTS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={creating}>
          {creating ? 'מוסיף/ה...' : '+ הוספת יעד'}
        </button>
      </form>

      <div className="row-actions" style={{ margin: '16px 0' }}>
        {[
          ['all', 'הכל'],
          ['active', 'פעילים'],
          ['done', 'הושלמו'],
        ].map(([key, label]) => (
          <button
            key={key}
            className={'btn btn-sm ' + (filter === key ? 'btn-primary' : 'btn-secondary')}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">🎯</span>
          <p>אין יעדים להצגה.</p>
        </div>
      ) : (
        <div className="list">
          {visible.map((g) => (
            <div key={g._id} className="card">
              <div className="row-between">
                <div>
                  <h3 style={{ marginBottom: 4, textDecoration: g.status === 'done' ? 'line-through' : 'none' }}>
                    {g.title}
                  </h3>
                  {g.description && <p className="muted">{g.description}</p>}
                  {g.dueDate && (
                    <p className="muted">יעד לתאריך: {new Date(g.dueDate).toLocaleDateString('he-IL')}</p>
                  )}
                  <span className={'badge ' + (g.status === 'done' ? 'badge-done' : 'badge-active')}>
                    {g.status === 'done' ? 'הושלם' : 'פעיל'}
                  </span>{' '}
                  <span className="badge badge-pending">⭐ {g.points ?? 15}</span>
                </div>
                <div className="row-actions">
                  <button
                    className={'btn btn-sm ' + (g.status === 'done' ? 'btn-secondary' : 'btn-success')}
                    onClick={() => toggleDone(g)}
                  >
                    {g.status === 'done' ? 'סימון כפעיל' : 'סימון כהושלם'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(g._id)}>
                    מחיקה
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Celebration celebration={celebration} />
    </div>
  );
}
