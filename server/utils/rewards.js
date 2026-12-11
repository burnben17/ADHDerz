// כל פעולה שמזכה בנקודות עוברת דרך awardPoints, כדי ש-User.points ו-UserStats יישארו מסונכרנים
const User = require("../models/user");
const UserStats = require("../models/userStats");

const POINTS_PER_COMPLETED_SESSION = 10;
const POINTS_PER_COMPLETED_GOAL = 15;

function todayStr(date = new Date()) {
  return date.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function isYesterday(lastDateStr, today) {
  if (!lastDateStr) return false;
  const last = new Date(lastDateStr + "T00:00:00Z");
  const now = new Date(today + "T00:00:00Z");
  const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
}

/**
 * מזכה משתמש בנקודות ומעדכן את ה-streak היומי שלו.
 * @param {string} userId
 * @param {object} opts
 * @param {number} opts.points - נקודות להוספה
 * @param {number} [opts.minutes] - דקות ריכוז שנוספו (לפומודורו)
 * @param {boolean} [opts.sessionCompleted] - האם זה בגין סיום סשן פומודורו
 * @param {boolean} [opts.goalCompleted] - האם זה בגין השלמת יעד
 */
async function awardPoints(userId, { points = 0, minutes = 0, sessionCompleted = false, goalCompleted = false } = {}) {
  const userInc = { points };
  if (sessionCompleted) {
    userInc.completedSessions = 1;
    userInc.completedMinutes = minutes;
  }
  if (goalCompleted) {
    userInc.completedGoals = 1;
  }
  await User.findByIdAndUpdate(userId, { $inc: userInc });

  const today = todayStr();
  let stats = await UserStats.findOne({ userId });
  if (!stats) stats = new UserStats({ userId });

  if (stats.lastActiveDate !== today) {
    stats.currentStreak = isYesterday(stats.lastActiveDate, today) ? stats.currentStreak + 1 : 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    stats.lastActiveDate = today;
  }

  stats.pointsBalance += points;
  if (sessionCompleted) stats.pomodoroCompletedCount += 1;
  if (goalCompleted) stats.goalsCompletedCount += 1;

  await stats.save();
  return stats;
}

module.exports = {
  awardPoints,
  todayStr,
  POINTS_PER_COMPLETED_SESSION,
  POINTS_PER_COMPLETED_GOAL,
};
