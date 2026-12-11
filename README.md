# ADHDerz

פלטפורמה לצעירים עם ADHD - שידוך שותפים ללמידה משותפת, ניהול יעדים אישיים, טיימר פומודורו משותף, שיחת וידאו, ומערכת נקודות ורצפים יומיים שמעודדת התמדה.

פרויקט גמר הנדסי. צד לקוח ב-React (Vite), צד שרת ב-Node.js/Express, ובסיס נתונים ב-MongoDB Atlas.

---

## הרצת הפרויקט

1. פותחים את `ADHDerz.code-workspace` (פתיחה כפולה - VS Code נפתח ישר על התיקייה הנכונה).
2. בפעם הראשונה בלבד, בטרמינל המשולב:
   ```bash
   npm run install:all
   ```
3. הרצת שרת וקליינט יחד:
   ```bash
   npm run dev
   ```
   אפשר גם דרך Terminal ← Run Task… ← "▶ הרצת ADHDerz (שרת + קליינט)".
4. פותחים בדפדפן: http://localhost:5173

כשהכול רץ כמו שצריך, בטרמינל אמורות להופיע ההודעות `Connected to MongoDB Atlas` ו-`Server running on port 5000`.

### בדיקה מהירה שהכל עובד

1. נרשמים עם משתמש חדש (אפשר כתובת בדיונית, למשל `test1@test.com`).
2. בעמוד הפרופיל ממלאים תגית אחת ב"במה אני יכול/ה לעזור" ותגית אחת ב"במה אני צריכ/ה עזרה".
3. פותחים טאב נוסף ונרשמים עם משתמש שני, עם תגיות משלימות לראשון (מה שהראשון "צריך" = מה שהשני "יכול לעזור" ולהפך) - הם אמורים להופיע זה לזה במסך ההתאמות.
4. שולחים בקשת התאמה מהמשתמש הראשון, מאשרים מהשני בעמוד הבקשות - נפתחת שיחה אוטומטית.
5. בתוך השיחה אפשר לשלוח הודעות, להפעיל טיימר פומודורו משותף, ולפתוח שיחת וידאו (דרך Jitsi Meet, חינם וללא הרשמה).
6. בעמוד היעדים מוסיפים יעד ומסמנים אותו כהושלם - הנקודות מתעדכנות מיד בסטטיסטיקות ובתג הנקודות למעלה.

---

## אימות אימייל אמיתי

בהרשמה נשלח מייל עם קישור אימות. כדי שהמייל יישלח בפועל (ולא רק יודפס ללוג השרת, כברירת מחדל בפיתוח), צריך לחבר חשבון Gmail:

1. לוודא שב-Gmail מופעל אימות דו-שלבי: https://myaccount.google.com/security
2. ליצור App Password חדש בכתובת https://myaccount.google.com/apppasswords
3. למלא ב-`server/.env`:
   ```
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_APP_PASSWORD=the16charcode
   ```
   (בלי רווחים בקוד, גם אם גוגל מציג אותו עם רווחים).
4. להפעיל מחדש את השרת.

בלי השלב הזה האתר עדיין עובד במלואה - פשוט מעתיקים את קישור האימות מלוג הטרמינל של השרת ומדביקים בדפדפן.

בנוסף, אם רוצים שבכל ערב ישלח תזכורת למי שעוד לא נכנס לאתר באותו יום, זה כבר מוגדר (ראו `server/jobs/streakReminder.js`) ורץ אוטומטית מהשעה 20:00 - אפשר לשנות את השעה עם `REMINDER_HOUR` ב-`.env`.

---

## מבנה הפרויקט

```
adhderz/
├── ADHDerz.code-workspace
├── package.json             סקריפט "dev" שמריץ שרת+קליינט יחד
├── .vscode/                 הרצה/דיבאג מוכנים מראש ב-VS Code
├── server/                  Node.js + Express + Mongoose
│   ├── server.js
│   ├── models/              User, Conversation, Message, Request, Goal, PomodoroSession, UserStats
│   ├── routes/               auth, users, requests, conversations, messages, goals, studySessions, stats
│   ├── middleware/           auth.js (JWT), requireVerified.js (חוסם משתמש שלא אימת מייל)
│   ├── jobs/                 streakReminder.js (תזכורת ערבית)
│   ├── utils/rewards.js      לוגיקת הניקוד וה-streak, במקום אחד
│   ├── utils/mailer.js       שליחת מיילים דרך Gmail SMTP
│   └── .env                  MONGO_URI, JWT_SECRET, PORT, EMAIL_USER, EMAIL_APP_PASSWORD
└── client/                  React (Vite) + React Router
    └── src/
        ├── api/client.js         Axios + צירוף אוטומטי של ה-JWT
        ├── context/AuthContext    התחברות/הרשמה/משתמש מחובר
        ├── components/            Navbar, PomodoroTimer, VideoCall, TagInput, Celebration...
        └── pages/                 Home, Login, Register, VerifyEmail, Profile, Matches,
                                    Requests, Conversations, Chat, Goals, Stats
```

---

## לגבי קובץ ה-.env

ב-`server/.env` נמצאים פרטי החיבור ל-Atlas (`MONGO_URI`) ומפתח ה-JWT. הקובץ לא עולה ל-Git (הוא ב-`.gitignore`), כך שהפרטים האלה לא נחשפים כשהקוד עולה ל-GitHub. כדי להריץ את הפרויקט במחשב אחר, צריך ליצור `.env` חדש לפי התבנית ב-`.env.example`.

---

## בעיות נפוצות

| תקלה | פתרון |
|---|---|
| `Could not connect to any servers` / `querySrv ENOTFOUND` | ה-`MONGO_URI` לא תקין או שהקלאסטר לא פעיל - לבדוק ב-MongoDB Atlas שהקלאסטר קיים, ושה-IP הנוכחי מאושר תחת Network Access |
| הדפדפן נפתח על מסך ריק / שגיאת CORS | לוודא ששני השרתים רצים (5000 ו-5173) ושה-`.env` בקליינט מצביע ל-`http://localhost:5000` |
| `npm run dev` לא מוכר בשורש | להריץ קודם `npm run install:all` |
| פורט 5000/5173 תפוס | לסגור תהליכי node ישנים או לשנות `PORT` ב-`server/.env` ו-`VITE_API_URL` ב-`client/.env` בהתאמה |
| מייל האימות לא מגיע לתיבת הדואר | תקין אם `EMAIL_USER`/`EMAIL_APP_PASSWORD` לא מוגדרים - ראו סעיף "אימות אימייל" למעלה. אפשר גם להעתיק את הקישור מלוג הטרמינל של השרת |
| שיחת הווידאו לא מבקשת הרשאת מצלמה/מיקרופון בתוך העמוד | ללחוץ "פתיחה בחלון נפרד" ליד כפתור שיחת הווידאו - חלק מהדפדפנים חוסמים הרשאות מצלמה בתוך iframe מוטמע |
