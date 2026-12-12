const mongoose = require('mongoose');

const POST_CATEGORIES = ['grade', 'improvement', 'achievement', 'other'];

const commentSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// פוסט בפיד: משתמש משתף הישג (ציון, שיפור וכו'), אפשר עם תמונה.
const postSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, default: '', trim: true, maxlength: 1000 },
    imageUrl: { type: String, default: '' }, // /media/:id
    category: { type: String, enum: POST_CATEGORIES, default: 'achievement' },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // "🔥" - מי פרגן לפוסט
    comments: [commentSchema],
  },
  { timestamps: true, versionKey: false }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ authorId: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
module.exports.POST_CATEGORIES = POST_CATEGORIES;
