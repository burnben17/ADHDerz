import { useState } from 'react';

export default function VideoCall({ conversationId }) {
  const [open, setOpen] = useState(false);

  // חדר Jitsi ייחודי לכל שיחה, לפי מזהה ה-conversation
  const roomName = `ADHDerz-app-${conversationId}`;
  const roomUrl = `https://meet.jit.si/${roomName}`;

  return (
    <div className="card" style={{ marginTop: 14 }}>
      <div className="row-between">
        <h3 style={{ marginBottom: 0 }}>📹 שיחת וידאו / טלפון</h3>
        <div className="row-actions">
          <a className="btn btn-secondary btn-sm" href={roomUrl} target="_blank" rel="noopener noreferrer">
            פתיחה בחלון נפרד
          </a>
          <button className="btn btn-primary btn-sm" onClick={() => setOpen((v) => !v)}>
            {open ? 'סגירת שיחת הווידאו' : 'התחלת שיחת וידאו'}
          </button>
        </div>
      </div>

      {open && (
        <div style={{ marginTop: 14, borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <iframe
            title="שיחת וידאו"
            src={roomUrl}
            allow="camera; microphone; fullscreen; display-capture; autoplay"
            style={{ width: '100%', height: '480px', border: 'none', display: 'block' }}
          />
          <p className="muted" style={{ padding: '8px 10px 0' }}>
            אם המצלמה/מיקרופון לא עובדים בתוך החלון המוטמע, אפשר להשתמש ב"פתיחה בחלון נפרד" למעלה.
          </p>
        </div>
      )}
    </div>
  );
}
