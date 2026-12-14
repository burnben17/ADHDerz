const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const Conversation = require('../models/conversation');
const Message = require('../models/message');
const { todayStr } = require('../utils/rewards');

const previousDay = (day) =>
  new Date(Date.parse(day) - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// רצף של שיחה: ימים עוקבים שבהם שני הצדדים כתבו לפחות הודעה אחת
async function conversationStreaks(ids) {
  const mutualDays = await Message.aggregate([
    { $match: { conversationId: { $in: ids } } },
    {
      $group: {
        _id: {
          conversation: '$conversationId',
          day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Jerusalem' } },
        },
        senders: { $addToSet: '$senderId' },
      },
    },
    { $match: { 'senders.1': { $exists: true } } },
  ]);

  const days = new Set(mutualDays.map(({ _id }) => `${_id.conversation}|${_id.day}`));
  const today = todayStr();

  return (id) => {
    const doneToday = days.has(`${id}|${today}`);
    // אם היום עוד לא כתבו שניהם, הרצף מאתמול עדיין חי עד חצות
    let day = doneToday ? today : previousDay(today);
    let streak = 0;
    while (days.has(`${id}|${day}`)) {
      streak += 1;
      day = previousDay(day);
    }
    return { streak, streakDoneToday: doneToday };
  };
}

router.get('/', auth, async (req, res) => {
  try {
    const myId = req.userId;

    const conversations = await Conversation.find({
      participants: myId
    })
      .populate('participants', 'fullName email')
      .sort({ updatedAt: -1 });

    const streakOf = await conversationStreaks(conversations.map((c) => c._id));
    res.json(conversations.map((c) => ({ ...c.toObject(), ...streakOf(c._id) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;