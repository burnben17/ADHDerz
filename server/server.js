require('dotenv').config();
console.log("MONGO_URI loaded?", process.env.MONGO_URI ? "YES" : "NO");


const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const requestRoutes = require('./routes/requests');
const conversationsRoutes = require('./routes/conversations');
const messagesRoutes = require('./routes/messages');
const goalsRoutes = require('./routes/goals');
const studySessionsRoutes = require('./routes/studySessions');
const statsRoutes = require('./routes/stats');
const postsRoutes = require('./routes/posts');
const mediaRoutes = require('./routes/media');
const app = express();

app.use(cors());
// התמונות (פרופיל, רקע, פוסטים) נשלחות כ-data URL בתוך ה-JSON, ולכן המגבלה גבוהה מברירת המחדל
app.use(express.json({ limit: '6mb' }));
app.use('/posts', postsRoutes);
app.use('/media', mediaRoutes);
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/requests', requestRoutes);
app.use('/conversations', conversationsRoutes);
app.use('/messages', messagesRoutes);
app.use('/goals', goalsRoutes);
app.use('/study-sessions', studySessionsRoutes);
app.use('/stats', statsRoutes);

app.get('/', (req, res) => {
  res.send('OK');
});

const mongoUri = process.env.MONGO_URI;

async function start() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas');
    console.log("DB NAME:", mongoose.connection.name);

    try {
      await require('./utils/fixConversations').fixConversations();
    } catch (err) {
      console.error('fixConversations failed:', err.message);
    }


    const port = process.env.PORT || 5000;
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

const PomodoroSession = require("./models/studySession");
const { awardPoints, POINTS_PER_COMPLETED_SESSION } = require("./utils/rewards");
const { runStreakReminderCheck } = require("./jobs/streakReminder");

function startAutoFinisher() {
  // בודק כל 10 שניות; אפשר להעלות ל-30-60 שניות בפרודקשן
  setInterval(async () => {
    try {
      const now = new Date();

      const expired = await PomodoroSession.find({
        status: "active",
        endsAtPlanned: { $lte: now },
      }).limit(50);

      for (const s of expired) {
        s.status = "finished";
        s.endedAt = now;
        s.completedNow = true;

        if (!s.pointsAwarded) {
          await Promise.all(
            s.participants.map((participantId) =>
              awardPoints(participantId, {
                points: POINTS_PER_COMPLETED_SESSION,
                minutes: s.durationMinutes,
                sessionCompleted: true,
              })
            )
          );
          s.pointsAwarded = true;
        }

        await s.save();
      }
    } catch (e) {
      console.error("AutoFinisher error:", e.message);
    }
  }, 10_000);
}

// משעה זו ואילך כל יום (שעון השרת) נבדק מי עוד לא נכנס היום ונשלחת לו תזכורת. אפשר לשנות ב-.env
const REMINDER_HOUR = Number(process.env.REMINDER_HOUR ?? 20);

function startStreakReminderScheduler() {
  let lastRunDate = null;

  setInterval(async () => {
    try {
      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);
      if (now.getHours() < REMINDER_HOUR) return;
      if (lastRunDate === todayStr) return;

      lastRunDate = todayStr;
      const result = await runStreakReminderCheck();
      console.log(`[streakReminder] נבדקו ${result.checked} משתמשים, נשלחו ${result.sent} תזכורות.`);
    } catch (e) {
      console.error("streakReminder error:", e.message);
    }
  }, 15 * 60 * 1000);
}

start();
startAutoFinisher();
startStreakReminderScheduler();
