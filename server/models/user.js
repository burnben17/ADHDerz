const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },

    canHelpTags: [{ type: String, trim: true }],
    needHelpTags: [{ type: String, trim: true }],

    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, default: null, select: false },
    emailVerificationExpires: { type: Date, default: null, select: false },

    points: { type: Number, default: 0 },
    completedSessions: { type: Number, default: 0 },
    completedMinutes: { type: Number, default: 0 },
    completedGoals: { type: Number, default: 0 },

    lastSeenDate: { type: String, default: '' }, // YYYY-MM-DD, לתזכורת ערבית למי שלא נכנס
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("User", UserSchema);