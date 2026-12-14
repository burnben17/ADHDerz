// חלונות זמן ללמידה - המפתחות זהים לאלה שבשרת (server/utils/studyTimes.js)
export const STUDY_TIMES = [
  { key: 'morning', label: 'בוקר', hours: '08:00–12:00', emoji: '🌅' },
  { key: 'noon', label: 'צהריים', hours: '12:00–16:00', emoji: '☀️' },
  { key: 'afternoon', label: 'אחר הצהריים', hours: '16:00–20:00', emoji: '🌇' },
  { key: 'evening', label: 'ערב', hours: '20:00–00:00', emoji: '🌙' },
  { key: 'night', label: 'לילה', hours: '00:00–03:00', emoji: '🦉' },
];

export function studyTimeLabel(key) {
  return STUDY_TIMES.find((t) => t.key === key)?.label || key;
}

export const POST_CATEGORIES = [
  { key: 'grade', label: 'ציון', emoji: '💯' },
  { key: 'improvement', label: 'השתפרתי', emoji: '📈' },
  { key: 'achievement', label: 'הישג', emoji: '🏆' },
  { key: 'other', label: 'סתם שיתוף', emoji: '✨' },
];

export function categoryOf(key) {
  return POST_CATEGORIES.find((c) => c.key === key) || POST_CATEGORIES[2];
}

export function timeAgo(date) {
  const then = new Date(date);
  const now = new Date();
  const seconds = Math.max(0, Math.floor((now - then) / 1000));
  if (seconds < 60) return 'עכשיו';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes === 1 ? 'לפני דקה' : `לפני ${minutes} דקות`;
  // ימים נספרים לפי לוח השנה, לא לפי בלוקים של 24 שעות
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(then).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) {
    const hours = Math.floor(minutes / 60);
    return hours === 1 ? 'לפני שעה' : `לפני ${hours} שעות`;
  }
  if (days === 1) return 'אתמול';
  if (days === 2) return 'לפני יומיים';
  if (days < 7) return `לפני ${days} ימים`;
  return then.toLocaleDateString('he-IL');
}
