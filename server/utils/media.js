const Media = require('../models/media');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024; // 2MB אחרי פענוח - הלקוח מקטין תמונות לפני ההעלאה

class MediaError extends Error {}

// מקבל data URL (data:image/jpeg;base64,...) ושומר אותו כתמונה. מחזיר את הכתובת היחסית /media/:id
async function saveImageFromDataUrl(dataUrl, ownerId, kind) {
  const match = /^data:([a-z/+.-]+);base64,(.+)$/i.exec(dataUrl || '');
  if (!match) throw new MediaError('קובץ התמונה לא תקין');

  const contentType = match[1].toLowerCase();
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw new MediaError('אפשר להעלות רק תמונות (JPG, PNG, WEBP, GIF)');
  }

  const data = Buffer.from(match[2], 'base64');
  if (data.length > MAX_BYTES) throw new MediaError('התמונה גדולה מדי (עד 2MB)');

  const media = await Media.create({ ownerId, kind, contentType, data, size: data.length });
  return `/media/${media._id}`;
}

// מוחק תמונה ישנה לפי הכתובת שלה (למשל כשמחליפים תמונת פרופיל או מוחקים פוסט)
async function deleteImageByUrl(url, ownerId) {
  const id = /^\/media\/([a-f0-9]{24})$/i.exec(url || '')?.[1];
  if (!id) return;
  await Media.deleteOne({ _id: id, ownerId });
}

module.exports = { saveImageFromDataUrl, deleteImageByUrl, MediaError };
