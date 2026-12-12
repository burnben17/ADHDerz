const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Request = require('../models/request');
const auth = require('../middleware/auth');
const { sendVerificationEmail } = require('../utils/mailer');
const { todayStr } = require('../utils/rewards');
const { saveImageFromDataUrl, deleteImageByUrl, MediaError } = require('../utils/media');
const { cleanStudyTimes } = require('../utils/studyTimes');

const router = express.Router();

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 שעות

function issueVerificationToken() {
  return {
    token: crypto.randomBytes(32).toString('hex'),
    expires: new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS),
  };
}

router.get('/', (req, res) => {
  res.send('AUTH ROUTE OK');
});

router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, canHelpTags = [], needHelpTags = [] } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'fullName, email, password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { token: verificationToken, expires: verificationExpires } = issueVerificationToken();

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      canHelpTags,
      needHelpTags,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires,
    });

    // שולחים את מייל האימות ברקע - לא חוסמים/מפילים את ההרשמה אם השליחה נכשלת
    sendVerificationEmail({
      to: user.email,
      fullName: user.fullName,
      verifyUrl: `${CLIENT_URL}/verify-email?token=${verificationToken}`,
    }).catch((err) => console.error('sendVerificationEmail failed:', err.message));

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'Registered',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /auth/verify-email/:token - הקישור שנשלח במייל
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
      return res.status(400).json({ message: 'הקישור אינו תקין או שפג תוקפו' });
    }

    user.emailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    await user.save();

    return res.json({ message: 'האימייל אומת בהצלחה' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /auth/resend-verification - למקרה שהקישור פג תוקף
router.post('/resend-verification', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.emailVerified) {
      return res.status(200).json({ message: 'האימייל כבר מאומת' });
    }

    const { token: verificationToken, expires: verificationExpires } = issueVerificationToken();
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = verificationExpires;
    await user.save();

    const result = await sendVerificationEmail({
      to: user.email,
      fullName: user.fullName,
      verifyUrl: `${CLIENT_URL}/verify-email?token=${verificationToken}`,
    });

    return res.json({ message: 'מייל אימות נשלח מחדש', delivered: result.sent });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    user.lastSeenDate = todayStr();
    await user.save();

    return res.json({
      message: 'Logged in',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });

  const today = todayStr();
  if (user.lastSeenDate !== today) {
    await User.updateOne({ _id: user._id }, { lastSeenDate: today });
    user.lastSeenDate = today;
  }

  res.json(user);
});

// PUT /auth/profile - עדכון הפרופיל. כל שדה אופציונלי: מה שלא נשלח לא משתנה.
// avatar / cover: data URL של תמונה חדשה, או null כדי להסיר את התמונה הקיימת.
router.put('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { canHelpTags, needHelpTags, bio, studyTimes, avatar, cover } = req.body;

    if (Array.isArray(canHelpTags)) user.canHelpTags = canHelpTags;
    if (Array.isArray(needHelpTags)) user.needHelpTags = needHelpTags;
    if (typeof bio === 'string') user.bio = bio.trim().slice(0, 300);
    if (studyTimes !== undefined) user.studyTimes = cleanStudyTimes(studyTimes);

    // תמונות: שומרים את החדשה קודם, ורק אחרי שהמשתמש נשמר מוחקים את הישנה
    const oldImages = [];
    for (const [field, value, kind] of [['avatarUrl', avatar, 'avatar'], ['coverUrl', cover, 'cover']]) {
      if (value === undefined) continue;
      if (user[field]) oldImages.push(user[field]);
      user[field] = value ? await saveImageFromDataUrl(value, user._id, kind) : '';
    }

    await user.save();
    await Promise.all(oldImages.map((url) => deleteImageByUrl(url, user._id)));

    res.json(user);
  } catch (err) {
    if (err instanceof MediaError) return res.status(400).json({ message: err.message });
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'נתוני הפרופיל לא תקינים' });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /auth/matches - שידוך: חייבת להיות התאמה הדדית בתחומים (הוא יודע מה שאני צריכה, ואני יודעת מה שהוא צריך).
// בתוך ההתאמות, מי שיש לו גם שעות למידה משותפות איתי מופיע ראשון.
router.get('/matches', auth, async (req, res) => {
  try {
    const me = await User.findById(req.userId).select('canHelpTags needHelpTags studyTimes');
    if (!me) return res.status(404).json({ message: 'User not found' });

    const canHelp = me.canHelpTags || [];
    const needHelp = me.needHelpTags || [];

    
    if (needHelp.length === 0 && canHelp.length === 0) {
      return res.json([]);
    }

    // לא מציגים כהתאמה אפשרית מישהו שכבר יש איתו בקשה פעילה (ממתינה או מאושרת) -
    // כדי לא להציע "להתאים" עם מישהו שכבר שלחנו לו בקשה או שכבר חברים איתו
    const existingRequests = await Request.find({
      $or: [{ fromUserId: req.userId }, { toUserId: req.userId }],
      status: { $in: ['pending', 'accepted'] },
    }).select('fromUserId toUserId');

    const connectedUserIds = existingRequests.map((r) =>
      String(r.fromUserId) === String(req.userId) ? r.toUserId : r.fromUserId
    );

    const matches = await User.find({
      _id: { $ne: req.userId, $nin: connectedUserIds },


      canHelpTags: { $in: needHelp },


      needHelpTags: { $in: canHelp },
    })
      .select('_id fullName email canHelpTags needHelpTags studyTimes bio avatarUrl points')
      .lean();

    const myTimes = me.studyTimes || [];
    const ranked = matches
      .map((m) => {
        const theyHelpMe = (m.canHelpTags || []).filter((t) => needHelp.includes(t));
        const iHelpThem = (m.needHelpTags || []).filter((t) => canHelp.includes(t));
        const sharedStudyTimes = (m.studyTimes || []).filter((t) => myTimes.includes(t));
        return {
          ...m,
          sharedSubjects: [...new Set([...theyHelpMe, ...iHelpThem])],
          sharedStudyTimes,
          // שעות משותפות שוקלות יותר: שותפ/ה שלא יכול/ה ללמוד באותן שעות כמעט לא שימושי/ת
          matchScore: sharedStudyTimes.length * 3 + theyHelpMe.length + iHelpThem.length,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json(ranked);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


module.exports = router;
