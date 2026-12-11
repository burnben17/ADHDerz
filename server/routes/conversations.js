const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const Conversation = require('../models/conversation');

router.get('/', auth, async (req, res) => {
  try {
    const myId = req.userId;

    const conversations = await Conversation.find({
      participants: myId
    })
      .populate('participants', 'fullName email')
      .sort({ updatedAt: -1 });

    res.json(conversations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;