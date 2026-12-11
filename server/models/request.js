const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// מונע כפילות של pending בין אותו זוג (לא חובה אבל ממש עוזר)
requestSchema.index({ fromUserId: 1, toUserId: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);