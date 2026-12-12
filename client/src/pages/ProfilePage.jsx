import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import TagInput from '../components/TagInput.jsx';
import Loader from '../components/Loader.jsx';
import ProfileHeader from '../components/ProfileHeader.jsx';
import PostList from '../components/PostList.jsx';
import { resizeImage, IMAGE_SIZES } from '../utils/media.js';
import { STUDY_TIMES } from '../utils/profile.js';

const BIO_MAX = 300;

function toForm(p) {
  return {
    bio: p.bio || '',
    studyTimes: p.studyTimes || [],
    canHelpTags: p.canHelpTags || [],
    needHelpTags: p.needHelpTags || [],
  };
}

// להשוואה: הסדר של שעות הלמידה לא משנה, ורווחים בקצוות הביו נחתכים בשרת
function normalize(f) {
  return { ...f, bio: f.bio.trim(), studyTimes: [...f.studyTimes].sort() };
}

export default function ProfilePage() {
  const { setUser } = useAuth();
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [bio, setBio] = useState('');
  const [studyTimes, setStudyTimes] = useState([]);
  const [canHelpTags, setCanHelpTags] = useState([]);
  const [needHelpTags, setNeedHelpTags] = useState([]);
  // מה ששמור כרגע בשרת - כדי לדעת אם יש שינויים שעוד לא נשמרו
  const [savedForm, setSavedForm] = useState(null);
  // תמונה שנמצאת כרגע בהעלאה (תצוגה מקדימה עד שהשרת מאשר)
  const [uploading, setUploading] = useState({});
  const [imageMsg, setImageMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/auth/me')
      .then((me) => api.get(`/users/${me.data._id}`))
      .then((res) => {
        setProfile(res.data);
        const form = toForm(res.data);
        setBio(form.bio);
        setStudyTimes(form.studyTimes);
        setCanHelpTags(form.canHelpTags);
        setNeedHelpTags(form.needHelpTags);
        setSavedForm(form);
      })
      .catch(() => setError('שגיאה בטעינת הפרופיל'));
  }, []);

  const form = { bio, studyTimes, canHelpTags, needHelpTags };
  const dirty = savedForm !== null && JSON.stringify(normalize(form)) !== JSON.stringify(normalize(savedForm));

  // אזהרה לפני רענון/סגירה כשיש שינויים שלא נשמרו
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function applySavedUser(data) {
    setProfile((prev) => ({ ...prev, ...data }));
    setUser((prev) => ({
      ...prev,
      bio: data.bio,
      studyTimes: data.studyTimes,
      canHelpTags: data.canHelpTags,
      needHelpTags: data.needHelpTags,
      avatarUrl: data.avatarUrl,
      coverUrl: data.coverUrl,
    }));
  }

  // תמונות נשמרות מיד כשבוחרים אותן (כמו ברשתות חברתיות), בלי לחכות לכפתור השמירה
  async function saveImage(kind, value) {
    setError('');
    setImageMsg('');
    setUploading((prev) => ({ ...prev, [kind]: value }));
    try {
      const res = await api.put('/auth/profile', { [kind]: value });
      applySavedUser(res.data);
      const what = kind === 'avatar' ? 'תמונת הפרופיל' : 'תמונת הרקע';
      setImageMsg(value ? `✅ ${what} נשמרה` : `${what} הוסרה`);
      setTimeout(() => setImageMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'שמירת התמונה נכשלה. נסה/י שוב.');
    } finally {
      setUploading((prev) => ({ ...prev, [kind]: undefined }));
    }
  }

  function pickImage(kind) {
    return async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      setError('');
      try {
        const dataUrl = await resizeImage(file, IMAGE_SIZES[kind]);
        await saveImage(kind, dataUrl);
      } catch (err) {
        setError(err.message);
      }
    };
  }

  function toggleTime(key) {
    setStudyTimes((prev) => (prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const res = await api.put('/auth/profile', form);
      applySavedUser(res.data);
      const fresh = toForm(res.data);
      setBio(fresh.bio);
      setSavedForm(fresh);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'השמירה נכשלה. נסה/י שוב.');
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return error ? <div className="container"><div className="form-error">{error}</div></div> : <Loader />;

  const currentAvatar = uploading.avatar !== undefined ? uploading.avatar : profile.avatarUrl;
  const currentCover = uploading.cover !== undefined ? uploading.cover : profile.coverUrl;
  const busyImage = uploading.avatar !== undefined || uploading.cover !== undefined;

  return (
    <div className="container">
      {location.state?.firstTime && (
        <div className="card welcome-card">
          ברוך/ה הבא/ה! 🎉 כדי שנוכל למצוא לך שותפ/ה ללמידה, ספר/י לנו במה את/ה יכול/ה לעזור, במה את/ה
          זקוק/ה לעזרה ובאילו שעות נוח לך ללמוד.
        </div>
      )}

      {/* תצוגה מקדימה חיה: הביו, השעות והתמונות מתעדכנים כבר תוך כדי עריכה */}
      <ProfileHeader
        profile={{ ...profile, bio, studyTimes, canHelpTags, needHelpTags }}
        avatarSrc={currentAvatar}
        coverSrc={currentCover}
        onPickAvatar={pickImage('avatar')}
        onPickCover={pickImage('cover')}
      />
      {(busyImage || imageMsg) && (
        <div className="image-status">{busyImage ? 'שומר/ת את התמונה...' : imageMsg}</div>
      )}

      <form className="card" onSubmit={handleSave}>
        <h3>עריכת הפרופיל</h3>

        {(currentAvatar || currentCover) && (
          <div className="row-actions" style={{ marginBottom: 14 }}>
            {currentAvatar && (
              <button type="button" className="btn btn-ghost btn-sm" disabled={busyImage} onClick={() => saveImage('avatar', null)}>
                הסרת תמונת הפרופיל
              </button>
            )}
            {currentCover && (
              <button type="button" className="btn btn-ghost btn-sm" disabled={busyImage} onClick={() => saveImage('cover', null)}>
                הסרת תמונת הרקע
              </button>
            )}
          </div>
        )}

        <div className="field">
          <label htmlFor="bio">ביו - כמה מילים עליך</label>
          <textarea
            id="bio"
            rows={3}
            maxLength={BIO_MAX}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="לדוגמה: סטודנטית שנה ב' להנדסה, אוהבת ללמוד עם מוזיקה ברקע 🎧"
          />
        </div>
        <div className="form-hint">{bio.length}/{BIO_MAX}</div>

        <div className="field">
          <label>מתי הכי נוח לי ללמוד</label>
          <div className="row-actions">
            {STUDY_TIMES.map((t) => (
              <button
                key={t.key}
                type="button"
                className={'choice-chip' + (studyTimes.includes(t.key) ? ' selected' : '')}
                onClick={() => toggleTime(t.key)}
                aria-pressed={studyTimes.includes(t.key)}
              >
                {t.emoji} {t.label} <span className="choice-sub">{t.hours}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="form-hint">אפשר לבחור כמה. בהתאמות נציג קודם שותפים שלומדים באותן שעות</div>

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

        {error && <div className="form-error">{error}</div>}

        <div className={'save-bar' + (dirty ? ' dirty' : '')}>
          <button className="btn btn-primary" type="submit" disabled={saving || !dirty}>
            {saving ? 'שומר/ת...' : 'שמירת שינויים'}
          </button>
          {dirty && !saving && <span className="save-bar-note">יש שינויים שעוד לא נשמרו</span>}
          {saved && <span className="muted">✅ נשמר בהצלחה</span>}
        </div>
      </form>

      <h2 className="section-title">הפוסטים שלי</h2>
      <PostList author={profile._id} emptyText="עוד לא שיתפת הישגים. אפשר לפרסם מהפיד 📣" />
    </div>
  );
}
