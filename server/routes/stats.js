const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const User = require('../models/user');
const UserStats = require('../models/userStats');
const { activeStreak } = require('../utils/rewards');

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      'points completedSessions completedMinutes completedGoals'
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    const stats = await UserStats.findOne({ userId: req.userId });

    res.json({
      userId: req.userId,
      points: user.points,
      completedSessions: user.completedSessions,
      completedMinutes: user.completedMinutes,
      completedGoals: user.completedGoals,
      pointsBalance: stats ? stats.pointsBalance : 0,
      pomodoroCompletedCount: stats ? stats.pomodoroCompletedCount : 0,
      goalsCompletedCount: stats ? stats.goalsCompletedCount : 0,
      currentStreak: activeStreak(stats),
      bestStreak: stats ? stats.bestStreak : 0,
      lastActiveDate: stats ? stats.lastActiveDate : '',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
