import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import TagInput from '../components/TagInput.jsx';
import Loader from '../components/Loader.jsx';

export default function ProfilePage() {
  const { setUser } = useAuth();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [canHelpTags, setCanHelpTags] = useState([]);
  const [needHelpTags, setNeedHelpTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then((res) => {
      setProfile(res.data);
      setCanHelpTags(res.data.canHelpTags || []);
      setNeedHelpTags(res.data.needHelpTags || []);
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await api.put('/auth/profile', { canHelpTags, needHelpTags });
      setProfile(res.data);
      setUser((prev) => ({ ...prev, canHelpTags, needHelpTags }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return <Loader />;

  return (
    <div className="container">
      <div className="page-header">
        <h1>הפרופיל שלי</h1>
        <p>{profile.fullName} · {profile.email}</p>
        {location.state?.firstTime && (
          <p className="muted">
            ברוך/ה הבא/ה! כדי שנוכל למצוא לך שותפ/ה ללמידה, ספר/י לנו במה את/ה יכול/ה לעזור ובמה
            את/ה זקוק/ה לעזרה.
          </p>
        )}
      </div>

      <form className="card" onSubmit={handleSave}>
        <div className="field">
          <label>תחומים שבהם אני יכול/ה לעזור לאחרים</label>
          <TagInput value={canHelpTags} onChange={setCanHelpTags} placeholder="לדוגמה: מתמטיקה, אנגלית..." />
        </div>
        <div className="form-hint">הקלד/י תחום ולחצ/י Enter או פסיק כדי להוסיף</div>

        <div className="field">
          <label>תחומים שבהם אני זקוק/ה לעזרה</label>
          <TagInput
            value={needHelpTags}
            onChange={setNeedHelpTags}
            placeholder="לדוגמה: פיזיקה, כתיבה..."
            variant="accent"
          />
        </div>
        <div className="form-hint">הקלד/י תחום ולחצ/י Enter או פסיק כדי להוסיף</div>

        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'שומר/ת...' : 'שמירת שינויים'}
        </button>
        {saved && <span className="muted" style={{ marginRight: 12 }}>✅ נשמר בהצלחה</span>}
      </form>
    </div>
  );
}
