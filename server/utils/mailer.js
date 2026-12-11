// שליחת מיילים דרך Gmail SMTP - דורש EMAIL_USER + EMAIL_APP_PASSWORD ב-.env (App Password, לא הסיסמה הרגילה)
const nodemailer = require('nodemailer');

let transporter = null;
let warnedMissingConfig = false;

function getTransporter() {
  if (transporter) return transporter;

  const { EMAIL_USER, EMAIL_APP_PASSWORD } = process.env;
  if (!EMAIL_USER || !EMAIL_APP_PASSWORD) {
    if (!warnedMissingConfig) {
      console.warn(
        '[mailer] EMAIL_USER / EMAIL_APP_PASSWORD לא מוגדרים ב-.env - מיילי אימות לא יישלחו בפועל (רק יודפסו ללוג).'
      );
      warnedMissingConfig = true;
    }
    return null;
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: EMAIL_USER, pass: EMAIL_APP_PASSWORD },
  });
  return transporter;
}

async function sendVerificationEmail({ to, fullName, verifyUrl }) {
  const t = getTransporter();

  const subject = 'ADHDerz - אימות כתובת אימייל';
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #23263a;">
      <h2 style="color: #4451d6;">🧠 ADHDerz</h2>
      <p>היי ${fullName || ''},</p>
      <p>תודה שנרשמת ל-ADHDerz! כדי להשלים את ההרשמה, אשרי את כתובת האימייל שלך בלחיצה על הכפתור:</p>
      <p style="text-align: center; margin: 28px 0;">
        <a href="${verifyUrl}"
           style="background:#5b6bf5;color:#fff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
          אימות כתובת אימייל
        </a>
      </p>
      <p style="color:#6b7086;font-size:0.85rem;">אם הכפתור לא עובד, אפשר להעתיק את הקישור הזה לדפדפן:<br>${verifyUrl}</p>
      <p style="color:#6b7086;font-size:0.85rem;">הקישור בתוקף ל-24 שעות. אם לא נרשמת לשירות, אפשר להתעלם מהמייל הזה.</p>
    </div>
  `;

  if (!t) {
    console.log(`[mailer] (DEV FALLBACK - לא נשלח מייל אמיתי) קישור אימות עבור ${to}:\n${verifyUrl}`);
    return { sent: false, reason: 'no-transport' };
  }

  try {
    await t.sendMail({ from: `"ADHDerz" <${process.env.EMAIL_USER}>`, to, subject, html });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] שליחת מייל אימות נכשלה:', err.message);
    console.log(`[mailer] קישור אימות (לצפייה ידנית) עבור ${to}:\n${verifyUrl}`);
    return { sent: false, reason: err.message };
  }
}

async function sendStreakReminderEmail({ to, fullName, streak }) {
  const t = getTransporter();

  const streakLine =
    streak > 0
      ? `שמרת על רצף של ${streak} ימים - חבל לאבד אותו היום! 🔥`
      : 'עוד לא נכנסת היום - בואי נתחיל, גם 10 דקות סבבה.';

  const subject = 'ADHDerz - לא נכנסת היום, הכל טוב? 👋';
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #23263a;">
      <h2 style="color: #4451d6;">🧠 ADHDerz</h2>
      <p>היי ${fullName || ''},</p>
      <p>${streakLine}</p>
      <p style="text-align: center; margin: 28px 0;">
        <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}"
           style="background:#5b6bf5;color:#fff;padding:12px 28px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
          כניסה ל-ADHDerz
        </a>
      </p>
      <p style="color:#6b7086;font-size:0.85rem;">מקבל/ת את המייל הזה כי עוד לא נכנסת להיום ב-ADHDerz.</p>
    </div>
  `;

  if (!t) {
    console.log(`[mailer] (DEV FALLBACK - לא נשלח מייל אמיתי) תזכורת ערבית עבור ${to}`);
    return { sent: false, reason: 'no-transport' };
  }

  try {
    await t.sendMail({ from: `"ADHDerz" <${process.env.EMAIL_USER}>`, to, subject, html });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] שליחת תזכורת ערבית נכשלה:', err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendVerificationEmail, sendStreakReminderEmail };
