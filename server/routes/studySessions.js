const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const Conversation = require("../models/conversation");
const PomodoroSession = require("../models/studySession");
const { awardPoints, POINTS_PER_COMPLETED_SESSION } = require("../utils/rewards");

function isParticipant(conversation, userId) {
  return conversation.participants
    .map(String)
    .includes(String(userId));
}

// POST /study-sessions/start - body: { conversationId, durationMinutes }
router.post("/start", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { conversationId, durationMinutes = 25 } = req.body;

    if (!conversationId) return res.status(400).json({ message: "Missing conversationId" });

    const conv = await Conversation.findById(conversationId).select("participants");
    if (!conv) return res.status(404).json({ message: "Conversation not found" });

    if (!isParticipant(conv, userId)) {
      return res.status(403).json({ message: "You are not a participant in this conversation" });
    }

    // אם כבר יש סשן active, מחזירים אותו במקום ליצור חדש
    const existing = await PomodoroSession.findOne({ conversationId, status: "active" });
    if (existing) {
      return res.status(200).json({ message: "Active session already exists", session: existing });
    }

    const now = new Date();
    const endsAtPlanned = new Date(now.getTime() + Number(durationMinutes) * 60 * 1000);

    const session = await PomodoroSession.create({
      conversationId,
      participants: conv.participants,
      durationMinutes: Number(durationMinutes),
      status: "active",
      startedAt: now,
      endsAtPlanned,
      endedAt: null,
      completedNow: false,
      pointsAwarded: false,
      startedBy: userId,
    });

    return res.status(201).json({ message: "Session started", session });
  } catch (err) {
    // שני start במקביל יתנגשו באינדקס היחיד - במקרה כזה פשוט מחזירים את הסשן הקיים
    if (err && err.code === 11000) {
      const { conversationId } = req.body;
      const existing = await PomodoroSession.findOne({ conversationId, status: "active" });
      return res.status(200).json({ message: "Active session already exists", session: existing });
    }
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// POST /study-sessions/:sessionId/finish
router.post("/:sessionId/finish", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { sessionId } = req.params;

    const session = await PomodoroSession.findById(sessionId);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const participantIds = session.participants.map(String);
    if (!participantIds.includes(String(userId))) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (session.status !== "active") {
      return res.status(400).json({ message: `Session already ${session.status}`, session });
    }

    const now = new Date();
    const completedNow = now >= session.endsAtPlanned;

    session.status = "finished";
    session.endedAt = now;
    session.completedNow = completedNow;
    session.finishedBy = userId;

    // נקודות רק אם הסשן הושלם בזמן ועוד לא הוענקו
    if (completedNow && session.pointsAwarded === false) {
      await Promise.all(
        session.participants.map((participantId) =>
          awardPoints(participantId, {
            points: POINTS_PER_COMPLETED_SESSION,
            minutes: session.durationMinutes,
            sessionCompleted: true,
          })
        )
      );
      session.pointsAwarded = true;
    }

    await session.save();

    return res.json({ message: "Session finished", session });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET /study-sessions/active/:conversationId - הסשן הפעיל כרגע לשיחה הזו, אם יש
router.get("/active/:conversationId", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const { conversationId } = req.params;

    const conv = await Conversation.findById(conversationId).select("participants");
    if (!conv) return res.status(404).json({ message: "Conversation not found" });
    if (!isParticipant(conv, userId)) return res.status(403).json({ message: "Not allowed" });

    const active = await PomodoroSession.findOne({ conversationId, status: "active" });
    return res.json(active || null);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;