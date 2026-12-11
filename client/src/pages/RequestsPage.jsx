import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';
import { useNotify } from '../hooks/useNotify.js';

export default function RequestsPage() {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const notify = useNotify();

  async function load() {
    const res = await api.get('/requests');
    setRequests((prev) => {
      if (prev && res.data.length > prev.length) {
        notify('בקשת התאמה חדשה! 🎉', { body: 'מישהו רוצה ללמוד איתך' });
      }
      return res.data;
    });
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // בדיקה תקופתית לבקשות חדשות
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function accept(id) {
    setError('');
    try {
      const res = await api.post(`/requests/${id}/accept`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
      navigate(`/conversations/${res.data.conversationId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'אישור הבקשה נכשל. נסה/י שוב.');
    }
  }

  async function reject(id) {
    setError('');
    try {
      await api.post(`/requests/${id}/reject`);
      setRequests((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'דחיית הבקשה נכשלה. נסה/י שוב.');
    }
  }

  if (!requests) return <Loader />;

  return (
    <div className="container">
      <div className="page-header">
        <h1>בקשות שהתקבלו</h1>
        <p>אישור בקשה יוצר שיחה ופותח את האפשרות ללמוד ביחד.</p>
      </div>

      {error && <div className="form-error">{error}</div>}

      {requests.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">📭</span>
          <p>אין כרגע בקשות ממתינות.</p>
        </div>
      ) : (
        <div className="list">
          {requests.map((r) => (
            <div key={r._id} className="card row-between">
              <div>
                <h3 style={{ marginBottom: 4 }}>{r.fromUserId?.fullName || 'משתמש'}</h3>
                <p className="muted" style={{ marginBottom: 8 }}>{r.fromUserId?.email}</p>
                <div className="row-actions">
                  {(r.fromUserId?.canHelpTags || []).map((t) => (
                    <span key={t} className="tag-chip">{t}</span>
                  ))}
                </div>
              </div>
              <div className="row-actions">
                <button className="btn btn-success btn-sm" onClick={() => accept(r._id)}>
                  אישור
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => reject(r._id)}>
                  דחייה
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
