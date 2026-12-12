import Avatar from './Avatar.jsx';
import { mediaUrl } from '../utils/media.js';
import { STUDY_TIMES } from '../utils/profile.js';

// ראש הפרופיל בסגנון רשת חברתית: תמונת רקע, תמונת פרופיל, ביו, כוכבים והישגים.
// משמש גם בפרופיל שלי (עם כפתורי עריכה) וגם בפרופיל של משתמשים אחרים.
export default function ProfileHeader({ profile, avatarSrc, coverSrc, onPickAvatar, onPickCover }) {
  const avatar = avatarSrc !== undefined ? avatarSrc : profile.avatarUrl;
  const cover = coverSrc !== undefined ? coverSrc : profile.coverUrl;
  const times = STUDY_TIMES.filter((t) => (profile.studyTimes || []).includes(t.key));

  return (
    <div className="card profile-hero">
      <div
        className={'profile-cover' + (cover ? '' : ' empty')}
        style={cover ? { backgroundImage: `url("${mediaUrl(cover)}")` } : undefined}
      >
        {onPickCover && (
          <label className="btn btn-sm profile-cover-btn">
            🖼️ {cover ? 'החלפת רקע' : 'הוספת רקע'}
            <input type="file" accept="image/*" hidden onChange={onPickCover} />
          </label>
        )}
      </div>

      <div className="profile-hero-body">
        <div className="profile-avatar-wrap">
          <Avatar src={avatar} name={profile.fullName} size={112} className="profile-avatar" />
          {onPickAvatar && (
            <label className="profile-avatar-btn" title="החלפת תמונת פרופיל">
              📷
              <input type="file" accept="image/*" hidden onChange={onPickAvatar} />
            </label>
          )}
        </div>

        <div className="profile-hero-main">
          <h1 className="profile-name">{profile.fullName}</h1>
          {profile.bio ? <p className="profile-bio">{profile.bio}</p> : <p className="muted">עוד אין ביו ✍️</p>}

          <div className="profile-stats">
            <span className="profile-stars" title="כוכבים שנצברו מסשנים ויעדים">
              ⭐ {profile.points ?? 0} כוכבים
            </span>
            <span className="summary-chip">
              🔥 {profile.currentStreak === 1 ? 'יום אחד' : `${profile.currentStreak ?? 0} ימים`} ברצף
            </span>
            <span className="summary-chip">⏱️ {profile.completedSessions ?? 0} סשנים</span>
            <span className="summary-chip">🎯 {profile.completedGoals ?? 0} יעדים</span>
          </div>

          {times.length > 0 && (
            <div className="profile-section">
              <span className="profile-section-title">🕒 לומד/ת בשעות</span>
              <div className="row-actions">
                {times.map((t) => (
                  <span key={t.key} className="time-chip">
                    {t.emoji} {t.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(profile.canHelpTags?.length > 0 || profile.needHelpTags?.length > 0) && (
            <div className="profile-section">
              <span className="profile-section-title">📚 תחומים</span>
              <div className="row-actions">
                {(profile.canHelpTags || []).map((t) => (
                  <span key={'c' + t} className="tag-chip" title="יכול/ה לעזור">{t}</span>
                ))}
                {(profile.needHelpTags || []).map((t) => (
                  <span key={'n' + t} className="tag-chip accent" title="צריך/ה עזרה">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
