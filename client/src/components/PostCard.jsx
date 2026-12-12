import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import Avatar from './Avatar.jsx';
import { mediaUrl } from '../utils/media.js';
import { categoryOf, timeAgo } from '../utils/profile.js';

export default function PostCard({ post, onDeleted }) {
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [likedByMe, setLikedByMe] = useState(post.likedByMe);
  const [comments, setComments] = useState(post.comments || []);
  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [pop, setPop] = useState(false);

  const author = post.author || {};
  const category = categoryOf(post.category);

  async function toggleLike() {
    // עדכון אופטימי: הממשק מגיב מיד, והשרת מאשר אחר כך
    const next = !likedByMe;
    setLikedByMe(next);
    setLikesCount((c) => c + (next ? 1 : -1));
    if (next) {
      setPop(true);
      setTimeout(() => setPop(false), 400);
    }
    try {
      const res = await api.post(`/posts/${post._id}/like`);
      setLikedByMe(res.data.likedByMe);
      setLikesCount(res.data.likesCount);
    } catch {
      setLikedByMe(!next);
      setLikesCount((c) => c + (next ? -1 : 1));
    }
  }

  async function addComment(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setError('');
    try {
      const res = await api.post(`/posts/${post._id}/comments`, { text });
      setComments(res.data);
      setDraft('');
    } catch (err) {
      setError(err.response?.data?.message || 'שליחת התגובה נכשלה');
    }
  }

  async function remove() {
    if (!window.confirm('למחוק את הפוסט?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDeleted?.(post._id);
    } catch (err) {
      setError(err.response?.data?.message || 'המחיקה נכשלה');
    }
  }

  return (
    <article className="card post-card">
      <header className="post-header">
        <Link to={`/users/${author._id}`} className="post-author">
          <Avatar src={author.avatarUrl} name={author.fullName} size={46} />
          <div>
            <div className="post-author-name">{author.fullName || 'משתמש/ת'}</div>
            <div className="muted post-meta">
              ⭐ {author.points ?? 0} · {timeAgo(post.createdAt)}
            </div>
          </div>
        </Link>
        <span className={'category-chip cat-' + category.key}>
          {category.emoji} {category.label}
        </span>
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.imageUrl && <img className="post-image" src={mediaUrl(post.imageUrl)} alt="" loading="lazy" />}

      <div className="post-actions">
        <button className={'post-action' + (likedByMe ? ' liked' : '') + (pop ? ' pop' : '')} onClick={toggleLike}>
          🔥 {likedByMe ? 'פירגנת' : 'פרגון'}
          {likesCount > 0 && <span className="post-count">{likesCount}</span>}
        </button>
        <button className="post-action" onClick={() => setShowComments((s) => !s)}>
          💬 תגובות
          {comments.length > 0 && <span className="post-count">{comments.length}</span>}
        </button>
        {post.isMine && (
          <button className="post-action post-delete" onClick={remove}>
            🗑️ מחיקה
          </button>
        )}
      </div>

      {error && <div className="form-error">{error}</div>}

      {showComments && (
        <div className="post-comments">
          {comments.map((c) => (
            <div key={c._id} className="comment">
              <Avatar src={c.author?.avatarUrl} name={c.author?.fullName} size={32} />
              <div className="comment-bubble">
                <Link to={`/users/${c.author?._id}`} className="comment-author">{c.author?.fullName}</Link>
                <span>{c.text}</span>
              </div>
            </div>
          ))}
          <form className="chat-input-row" onSubmit={addComment}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="כתוב/י תגובה מפרגנת..."
              maxLength={300}
            />
            <button className="btn btn-primary btn-sm" type="submit" disabled={!draft.trim()}>
              שליחה
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
