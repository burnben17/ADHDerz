const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const User = require('../models/user');

router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid user id' });
  }
});

module.exports = router;