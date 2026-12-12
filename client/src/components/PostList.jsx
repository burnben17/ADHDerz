import { useEffect, useState } from 'react';
import api from '../api/client.js';
import PostCard from './PostCard.jsx';
import PostComposer from './PostComposer.jsx';
import Loader from './Loader.jsx';

// רשימת פוסטים עם "טעינת עוד". author - להציג רק פוסטים של משתמש אחד (בדף פרופיל)
export default function PostList({ author, withComposer = false, emptyText }) {
  const [posts, setPosts] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  async function load(before) {
    const params = {};
    if (author) params.author = author;
    if (before) params.before = before;
    const res = await api.get('/posts', { params });
    setHasMore(res.data.hasMore);
    return res.data.posts;
  }

  useEffect(() => {
    setPosts(null);
    load()
      .then(setPosts)
      .catch(() => setError('שגיאה בטעינת הפוסטים'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [author]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const more = await load(posts[posts.length - 1].createdAt);
      setPosts((prev) => [...prev, ...more]);
    } catch {
      setError('שגיאה בטעינת הפוסטים');
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <div className="post-list">
      {withComposer && <PostComposer onCreated={(post) => setPosts((prev) => [post, ...(prev || [])])} />}
      {error && <div className="form-error">{error}</div>}

      {!posts ? (
        !error && <Loader />
      ) : posts.length === 0 ? (
        <div className="card empty-state">
          <span className="emoji">📣</span>
          <p>{emptyText || 'עוד אין פוסטים.'}</p>
        </div>
      ) : (
        <>
          {posts.map((p) => (
            <PostCard key={p._id} post={p} onDeleted={(id) => setPosts((prev) => prev.filter((x) => x._id !== id))} />
          ))}
          {hasMore && (
            <button className="btn btn-secondary btn-block" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'טוען...' : 'עוד פוסטים'}
            </button>
          )}
        </>
      )}
    </div>
  );
}
