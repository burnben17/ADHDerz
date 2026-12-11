const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const requireVerified = require('../middleware/requireVerified');
const Conversation = require('../models/conversation');
const Message = require('../models/message');

// GET /messages/:conversationId
router.get('/:conversationId', auth, async (req, res) => {
  try {
    const myId = req.userId;
    const { conversationId } = req.params;

    const conv = await Conversation.findById(conversationId);
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });

    const isParticipant = conv.participants.some(p => String(p) === String(myId));
    if (!isParticipant) return res.status(403).json({ message: 'Not allowed' });

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /messages/:conversationId
router.post('/:conversationId', auth, requireVerified, async (req, res) => {
  try {
    const myId = req.userId;
    const { conversationId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) return res.status(400).json({ message: 'Text is required' });

    const conv = await Conversation.findById(conversationId);
    if (!conv) return res.status(404).json({ message: 'Conversation not found' });

    const isParticipant = conv.participants.some(p => String(p) === String(myId));
    if (!isParticipant) return res.status(403).json({ message: 'Not allowed' });

    const msg = await Message.create({
      conversationId,
      senderId: myId,
      text: text.trim(),
    });

    res.status(201).json(msg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;