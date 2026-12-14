const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const User = require('../models/user');
const UserStats = require('../models/userStats');
const Post = require('../models/post');
const { activeStreak } = require('../utils/rewards');

// השדות שמותר לראות בפרופיל של משתמש אחר
const PUBLIC_FIELDS =
  'fullName email bio avatarUrl coverUrl studyTimes canHelpTags needHelpTags points completedSessions completedMinutes completedGoals createdAt';

// GET /users/:id - פרופיל ציבורי (מהפיד או מההתאמות)
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(PUBLIC_FIELDS).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [stats, postsCount] = await Promise.all([
      UserStats.findOne({ userId: user._id }).select('currentStreak bestStreak lastActiveDate').lean(),
      Post.countDocuments({ authorId: user._id }),
    ]);

    res.json({
      ...user,
      currentStreak: activeStreak(stats),
      bestStreak: stats?.bestStreak ?? 0,
      postsCount,
    });
  } catch (err) {
    return res.status(400).json({ message: 'Invalid user id' });
  }
});

module.exports = router;
