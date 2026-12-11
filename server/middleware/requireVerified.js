// חוסם פעולות מול משתמשים אחרים (בקשת התאמה, אישור, הודעות) כל עוד האימייל לא אומת
const User = require('../models/user');

module.exports = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('emailVerified');
    if (!user) return res.status(401).json({ message: 'Invalid token' });

    if (!user.emailVerified) {
      return res.status(403).json({
        message: 'יש לאמת את כתובת האימייל לפני שליחת בקשות או הודעות. בדקי את תיבת הדואר שלך או בקשי לשלוח מייל אימות מחדש.',
        code: 'EMAIL_NOT_VERIFIED',
      });
    }

    next();
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
};
