import { useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import { resizeImage, IMAGE_SIZES } from '../utils/media.js';
import { POST_CATEGORIES } from '../utils/profile.js';

export default function PostComposer({ onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('achievement');
  const [image, setImage] = useState(null); // data URL אחרי הקטנה
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  async function pickImage(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      setImage(await resizeImage(file, IMAGE_SIZES.post));
    } catch (err) {
      setError(err.message);
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (!text.trim() && !image) return;
    setPosting(true);
    setError('');
    try {
      const res = await api.post('/posts', { text, category, image });
      onCreated?.(res.data);
      setText('');
      setImage(null);
      setCategory('achievement');
    } catch (err) {
      setError(err.response?.data?.message || 'הפרסום נכשל. נסה/י שוב.');
    } finally {
      setPosting(false);
    }
  }

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-top">
        <Avatar src={user?.avatarUrl} name={user?.fullName} size={46} />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="במה השתפרת השבוע? קיבלת ציון שאת/ה גאה בו? זה הזמן לפלקס 💪"
          maxLength={1000}
          rows={3}
        />
      </div>

      {image && (
        <div className="composer-preview">
          <img src={image} alt="תצוגה מקדימה" />
          <button type="button" className="composer-remove" onClick={() => setImage(null)} aria-label="הסרת התמונה">
            ×
          </button>
        </div>
      )}

      <div className="composer-categories">
        {POST_CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            className={'choice-chip' + (category === c.key ? ' selected' : '')}
            onClick={() => setCategory(c.key)}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="composer-bottom">
        <label className="btn btn-secondary btn-sm">
          📸 {image ? 'החלפת תמונה' : 'הוספת תמונה'}
          <input type="file" accept="image/*" hidden onChange={pickImage} />
        </label>
        <button className="btn btn-primary" type="submit" disabled={posting || (!text.trim() && !image)}>
          {posting ? 'מפרסם/ת...' : 'פרסום'}
        </button>
      </div>
    </form>
  );
}
