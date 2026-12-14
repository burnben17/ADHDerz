// שולח תזכורת למי שעוד לא נכנס היום - לכל היותר פעם ביום לכל משתמש
const User = require('../models/user');
const UserStats = require('../models/userStats');
const { sendStreakReminderEmail } = require('../utils/mailer');
const { todayStr, activeStreak } = require('../utils/rewards');

async function runStreakReminderCheck() {
  const today = todayStr();
  const users = await User.find({ emailVerified: true }).select('_id fullName email lastSeenDate');

  let sentCount = 0;
  for (const user of users) {
    if (user.lastSeenDate === today) continue;

    let stats = await UserStats.findOne({ userId: user._id });
    if (stats && stats.lastReminderSentDate === today) continue;
    if (!stats) stats = new UserStats({ userId: user._id });

    const result = await sendStreakReminderEmail({
      to: user.email,
      fullName: user.fullName,
      streak: activeStreak(stats),
    });

    stats.lastReminderSentDate = today;
    await stats.save();
    if (result.sent) sentCount += 1;
  }

  return { checked: users.length, sent: sentCount };
}

module.exports = { runStreakReminderCheck };
