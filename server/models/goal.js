const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['active', 'done'], default: 'active' },
    dueDate: { type: Date, default: null },
    points: { type: Number, enum: [5, 15, 30, 50], default: 15 },
    pointsAwarded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

goalSchema.index({ userId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Goal', goalSchema);