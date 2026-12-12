const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const auth = require('../middleware/auth');
const requireVerified = require('../middleware/requireVerified');
const Post = require('../models/post');
const { POST_CATEGORIES } = require('../models/post');
const { saveImageFromDataUrl, deleteImageByUrl, MediaError } = require('../utils/media');

const PAGE_SIZE = 15;
const AUTHOR_FIELDS = 'fullName avatarUrl points';

// מחזיר פוסט בצורה שהלקוח צריך: בלי רשימת הלייקים המלאה, עם מונה ו"האם אני פרגנתי"
function serialize(post, myId) {
  const likes = (post.likes || []).map(String);
  return {
    _id: post._id,
    author: post.authorId,
    text: post.text,
    imageUrl: post.imageUrl,
    category: post.category,
    createdAt: post.createdAt,
    likesCount: likes.length,
    likedByMe: likes.includes(String(myId)),
    isMine: String(post.authorId?._id || post.authorId) === String(myId),
    comments: (post.comments || []).map((c) => ({
      _id: c._id,
      author: c.authorId,
      text: c.text,
      createdAt: c.createdAt,
      isMine: String(c.authorId?._id || c.authorId) === String(myId),
    })),
  };
}

function populate(query) {
  return query.populate('authorId', AUTHOR_FIELDS).populate('comments.authorId', AUTHOR_FIELDS);
}

// GET /posts?before=<ISO date>&author=<userId> - הפיד, מהחדש לישן, בעמודים
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.author) {
      if (!mongoose.isValidObjectId(req.query.author)) return res.status(400).json({ message: 'Invalid author' });
      filter.authorId = req.query.author;
    }
    if (req.query.before) {
      const before = new Date(req.query.before);
      if (!Number.isNaN(before.getTime())) filter.createdAt = { $lt: before };
    }

    const posts = await populate(Post.find(filter).sort({ createdAt: -1 }).limit(PAGE_SIZE + 1)).lean();
    const hasMore = posts.length > PAGE_SIZE;

    res.json({
      posts: posts.slice(0, PAGE_SIZE).map((p) => serialize(p, req.userId)),
      hasMore,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /posts - פוסט חדש { text, category, image (data URL, אופציונלי) }
router.post('/', auth, requireVerified, async (req, res) => {
  let imageUrl = '';
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const category = POST_CATEGORIES.includes(req.body.category) ? req.body.category : 'achievement';

    if (!text && !req.body.image) {
      return res.status(400).json({ message: 'צריך לכתוב משהו או לצרף תמונה' });
    }
    if (text.length > 1000) return res.status(400).json({ message: 'הפוסט ארוך מדי (עד 1000 תווים)' });

    if (req.body.image) imageUrl = await saveImageFromDataUrl(req.body.image, req.userId, 'post');

    const post = await Post.create({ authorId: req.userId, text, category, imageUrl });
    const full = await populate(Post.findById(post._id)).lean();
    res.status(201).json(serialize(full, req.userId));
  } catch (err) {
    if (imageUrl) await deleteImageByUrl(imageUrl, req.userId).catch(() => {});
    if (err instanceof MediaError) return res.status(400).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /posts/:id/like - פרגון 🔥 (לחיצה נוספת מבטלת)
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select('likes');
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.some((id) => String(id) === String(req.userId));
    const update = liked ? { $pull: { likes: req.userId } } : { $addToSet: { likes: req.userId } };
    const updated = await Post.findByIdAndUpdate(post._id, update, { new: true }).select('likes');

    res.json({ likesCount: updated.likes.length, likedByMe: !liked });
  } catch (err) {
    res.status(400).json({ message: 'Invalid post id' });
  }
});

// POST /posts/:id/comments - תגובה { text }
router.post('/:id/comments', auth, requireVerified, async (req, res) => {
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) return res.status(400).json({ message: 'התגובה ריקה' });
    if (text.length > 300) return res.status(400).json({ message: 'התגובה ארוכה מדי (עד 300 תווים)' });

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { authorId: req.userId, text } } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const full = await populate(Post.findById(post._id)).lean();
    res.status(201).json(serialize(full, req.userId).comments);
  } catch (err) {
    res.status(400).json({ message: 'Invalid post id' });
  }
});

// DELETE /posts/:id - רק מי שכתב/ה את הפוסט
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (String(post.authorId) !== String(req.userId)) return res.status(403).json({ message: 'Not allowed' });

    await post.deleteOne();
    await deleteImageByUrl(post.imageUrl, req.userId);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid post id' });
  }
});

module.exports = router;
