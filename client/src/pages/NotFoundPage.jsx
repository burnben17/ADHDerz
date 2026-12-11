import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="card empty-state">
        <span className="emoji">🧭</span>
        <h2>הדף לא נמצא</h2>
        <p className="muted">כתובת ה-URL שביקשת לא קיימת.</p>
        <Link className="btn btn-primary" to="/">חזרה לדף הבית</Link>
      </div>
    </div>
  );
}
