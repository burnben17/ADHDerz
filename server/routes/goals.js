const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const Goal = require('../models/goal');
const { awardPoints } = require('../utils/rewards');

const ALLOWED_GOAL_POINTS = [5, 15, 30, 50];

// POST /goals - יצירת יעד חדש
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, dueDate, points } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ message: 'title is required' });

    const goal = await Goal.create({
      userId: req.userId,
      title: title.trim(),
      description: description ? String(description) : '',
      dueDate: dueDate ? new Date(dueDate) : null,
      points: ALLOWED_GOAL_POINTS.includes(Number(points)) ? Number(points) : 15,
    });

    res.status(201).json(goal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /goals?status=active|done - היעדים שלי
router.get('/', auth, async (req, res) => {
  try {
    const filter = { userId: req.userId };
    if (req.query.status) filter.status = req.query.status;

    const goals = await Goal.find(filter).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /goals/:id - עדכון יעד
router.put('/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    const { title, description, status, dueDate } = req.body;

    if (title !== undefined) goal.title = String(title).trim();
    if (description !== undefined) goal.description = String(description);
    if (status !== undefined) goal.status = status;
    if (dueDate !== undefined) goal.dueDate = dueDate ? new Date(dueDate) : null;

    // נקודות רק במעבר הראשון ל-done, כדי שלא יזכו פעמיים
    if (goal.status === 'done' && !goal.pointsAwarded) {
      goal.pointsAwarded = true;
      await awardPoints(req.userId, { points: goal.points, goalCompleted: true });
    }

    await goal.save();
    res.json(goal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /goals/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) return res.status(404).json({ message: 'Goal not found' });
    res.json({ message: 'Goal deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;