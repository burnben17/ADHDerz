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
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return 'עכשיו';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return minutes === 1 ? 'לפני דקה' : `לפני ${minutes} דקות`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? 'לפני שעה' : `לפני ${hours} שעות`;
  const days = Math.floor(hours / 24);
  if (days < 7) return days === 1 ? 'אתמול' : `לפני ${days} ימים`;
  return new Date(date).toLocaleDateString('he-IL');
}
