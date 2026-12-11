const mongoose = require('mongoose');

const userStatsSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },

    pointsBalance: { type: Number, default: 0 },

    pomodoroCompletedCount: { type: Number, default: 0 },
    goalsCompletedCount: { type: Number, default: 0 },

    currentStreak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: '' }, // YYYY-MM-DD
    lastReminderSentDate: { type: String, default: '' }, // YYYY-MM-DD
  },
  { timestamps: true }
);

module.exports = mongoose.model('UserStats', userStatsSchema);