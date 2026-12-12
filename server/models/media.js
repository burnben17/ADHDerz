const mongoose = require('mongoose');

// תמונה שהועלתה (תמונת פרופיל, רקע או תמונה בפוסט).
// נשמרת כ-Buffer במונגו ומוגשת דרך GET /media/:id, כך שה-JSON של המשתמשים והפוסטים נשאר קל.
const mediaSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: ['avatar', 'cover', 'post'], required: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Media', mediaSchema);
