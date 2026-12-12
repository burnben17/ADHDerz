const mongoose = require('mongoose');

// מזהה קבוע לזוג משתמשים, בלי תלות בסדר: "idA_idB" (ממוין)
function pairKeyOf(a, b) {
  return [String(a), String(b)].sort().join('_');
}

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
    ],
    // מונע שיחה כפולה לאותו זוג.
    // חשוב: אסור לשים unique על participants עצמו - זה מערך, ולכן MongoDB אוכף ייחודיות
    // על כל משתמש בנפרד, וכל משתמש היה יכול להיות רק בשיחה אחת.
    pairKey: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

// לחיפוש מהיר של השיחות של משתמש (לא ייחודי!)
conversationSchema.index({ participants: 1 });

// מחזיר את השיחה של הזוג, ויוצר אותה אם עוד אין (בפעולה אטומית אחת)
conversationSchema.statics.findOrCreateForPair = function (a, b) {
  const participants = [String(a), String(b)].sort();
  return this.findOneAndUpdate(
    { pairKey: pairKeyOf(a, b) },
    { $setOnInsert: { participants, pairKey: pairKeyOf(a, b) } },
    { upsert: true, new: true }
  );
};

const Conversation = mongoose.model('Conversation', conversationSchema);
Conversation.pairKeyOf = pairKeyOf;

module.exports = Conversation;
