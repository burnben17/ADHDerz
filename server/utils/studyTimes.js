// חלונות הזמן המועדפים ללמידה. המפתחות נשמרים במודל המשתמש; התוויות מוצגות בצד הלקוח.
const STUDY_TIMES = ['morning', 'noon', 'afternoon', 'evening', 'night'];

function cleanStudyTimes(input) {
  if (!Array.isArray(input)) return [];
  return STUDY_TIMES.filter((t) => input.includes(t));
}

module.exports = { STUDY_TIMES, cleanStudyTimes };
