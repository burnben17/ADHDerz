import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';
import Loader from '../components/Loader.jsx';
import PomodoroTimer from '../components/PomodoroTimer.jsx';
import VideoCall from '../components/VideoCall.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ChatPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  async function load() {
    const res = await api.get(`/messages/${id}`);
    setMessages(res.data);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    setSending(true);
    setError('');
    try {
      await api.post(`/messages/${id}`, { text: clean });
      setText('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'שליחת ההודעה נכשלה. נסה/י שוב.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header row-between">
        <div>
          <h1>שיחה</h1>
          <p>שוחח/י ותאמ/י סשן לימוד משותף</p>
        </div>
        <Link to="/conversations" className="btn btn-ghost btn-sm">← חזרה לשיחות</Link>
      </div>

      <PomodoroTimer conversationId={id} />
      <VideoCall conversationId={id} />

      <div className="card" style={{ marginTop: 14 }}>
        {!messages ? (
          <Loader />
        ) : (
          <div className="chat-window">
            {messages.length === 0 && (
              <div className="empty-state">
                <span className="emoji">👋</span>
                <p>עדיין אין הודעות - כתבו שלום!</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m._id} className={'msg-bubble ' + (m.senderId === user.id ? 'mine' : 'theirs')}>
                {m.text}
                <span className="msg-time">
                  {new Date(m.createdAt).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}

        {error && <div className="form-error">{error}</div>}

        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="כתוב/י הודעה..."
          />
          <button className="btn btn-primary" type="submit" disabled={sending || !text.trim()}>
            שליחה
          </button>
        </form>
      </div>
    </div>
  );
}
