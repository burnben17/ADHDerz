const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
    ],
  },
  { timestamps: true }
);

// מונע שיחה כפולה לאותו זוג (סדר לא משנה אם תמיד נשמור [A,B] ממוין)
conversationSchema.index({ participants: 1 }, { unique: true });

module.exports = mongoose.model('Conversation', conversationSchema);