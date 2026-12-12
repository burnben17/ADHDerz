import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Loader from '../components/Loader.jsx';
import ProfileHeader from '../components/ProfileHeader.jsx';
import PostList from '../components/PostList.jsx';

// פרופיל של משתמש/ת אחר/ת (נפתח בלחיצה על שם בפיד או בהתאמות)
export default function UserProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setProfile(null);
    setError('');
    api
      .get(`/users/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => setError('המשתמש/ת לא נמצא/ה'));
  }, [id]);

  if (user && String(user._id || user.id) === String(id)) return <Navigate to="/profile" replace />;

  if (error) {
    return (
      <div className="container">
        <div className="card empty-state">
          <span className="emoji">🤷</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }
  if (!profile) return <Loader />;

  return (
    <div className="container">
      <ProfileHeader profile={profile} />
      <h2 className="section-title">הפוסטים של {profile.fullName.split(' ')[0]}</h2>
      <PostList author={profile._id} emptyText="עוד אין פוסטים." />
    </div>
  );
}
