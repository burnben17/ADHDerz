const mongoose = require("mongoose");

const PomodoroSessionSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    durationMinutes: { type: Number, default: 25, min: 1, max: 180 },

    status: {
      type: String,
      enum: ["active", "finished", "cancelled"],
      default: "active",
      index: true,
    },

    startedAt: { type: Date, default: Date.now, index: true },
    endsAtPlanned: { type: Date, required: true, index: true },
    endedAt: { type: Date, default: null },

    completedNow: { type: Boolean, default: false },
    pointsAwarded: { type: Boolean, default: false, index: true },

    // מי התחיל/סיים (לא חובה אבל עוזר לדיבאג)
    startedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    finishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// מאפשר רק סשן active אחד לכל conversation (אבל אינסוף finished)
PomodoroSessionSchema.index(
  { conversationId: 1 },
  { unique: true, partialFilterExpression: { status: "active" } }
);

module.exports = mongoose.model("PomodoroSession", PomodoroSessionSchema);