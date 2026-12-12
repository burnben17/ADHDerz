const express = require('express');
const router = express.Router();

const Media = require('../models/media');

// GET /media/:id - מגיש תמונה. פתוח בלי טוקן כי תגית <img> לא שולחת כותרת Authorization;
// המזהה הוא ObjectId אקראי, ותמונה לא משתנה אחרי שהועלתה ולכן אפשר לשמור אותה במטמון.
router.get('/:id', async (req, res) => {
  try {
    const media = await Media.findById(req.params.id).select('contentType data');
    if (!media) return res.status(404).end();

    res.set('Content-Type', media.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.set('X-Content-Type-Options', 'nosniff');
    return res.send(media.data);
  } catch (err) {
    return res.status(404).end();
  }
});

module.exports = router;
