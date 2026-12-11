const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const requireVerified = require('../middleware/requireVerified');
const Request = require('../models/request');
const User = require('../models/user');
const Conversation = require('../models/conversation');

// POST /requests/:toUserId - שליחת בקשת התאמה למשתמש אחר
router.post('/:toUserId', auth, requireVerified, async (req, res) => {
  try {
    const fromUserId = req.userId;
    const { toUserId } = req.params;

    if (!toUserId) return res.status(400).json({ message: 'Missing toUserId' });
    if (String(fromUserId) === String(toUserId))
      return res.status(400).json({ message: 'You cannot request yourself' });

    const toUserExists = await User.findById(toUserId).select('_id');
    if (!toUserExists) return res.status(404).json({ message: 'Target user not found' });

    const existingPending = await Request.findOne({
      fromUserId,
      toUserId,
      status: 'pending',
    });

    if (existingPending) {
      return res.status(200).json({ message: 'Request already pending', request: existingPending });
    }

    const request = await Request.create({ fromUserId, toUserId });
    return res.status(201).json({ message: 'Request sent', request });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /requests - הבקשות שנכנסו אליי
router.get('/', auth, async (req, res) => {
  try {
    const myId = req.userId;

    const incoming = await Request.find({ toUserId: myId, status: 'pending' })
      .populate('fromUserId', 'fullName email canHelpTags needHelpTags')
      .sort({ createdAt: -1 });

    return res.json(incoming);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /requests/sent - הבקשות ששלחתי (כדי שהממשק יסמן "בקשה נשלחה")
router.get('/sent', auth, async (req, res) => {
  try {
    const sent = await Request.find({ fromUserId: req.userId })
      .populate('toUserId', 'fullName email canHelpTags needHelpTags')
      .sort({ createdAt: -1 });

    return res.json(sent);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /requests/:id/accept
router.post('/:id/accept', auth, requireVerified, async (req, res) => {
  try {
    const myId = req.userId;
    const { id } = req.params;

    const request = await Request.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (String(request.toUserId) !== String(myId))
      return res.status(403).json({ message: 'Not allowed' });

    if (request.status !== 'pending')
      return res.status(400).json({ message: `Request already ${request.status}` });

    request.status = 'accepted';
    await request.save();

    const a = String(request.fromUserId);
    const b = String(request.toUserId);
    const participants = [a, b].sort();

    let conversation = await Conversation.findOne({ participants });

    if (!conversation) {
      conversation = await Conversation.create({ participants });
    }

    return res.json({
      message: 'Request accepted',
      request,
      conversationId: conversation._id
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});


// POST /requests/:id/reject
router.post('/:id/reject', auth, async (req, res) => {
  try {
    const myId = req.userId;
    const { id } = req.params;

    const request = await Request.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (String(request.toUserId) !== String(myId))
      return res.status(403).json({ message: 'Not allowed' });

    if (request.status !== 'pending')
      return res.status(400).json({ message: `Request already ${request.status}` });

    request.status = 'rejected';
    await request.save();

    return res.json({ message: 'Request rejected', request });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;