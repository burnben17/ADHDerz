import api from '../api/client.js';

// התמונות נשמרות בשרת בכתובת יחסית (/media/:id); כאן הופכים אותה לכתובת מלאה
export function mediaUrl(path) {
  if (!path) return '';
  if (/^(data:|https?:)/.test(path)) return path;
  return `${api.defaults.baseURL}${path}`;
}

// מקטין תמונה בדפדפן לפני ההעלאה ומחזיר data URL (JPEG).
// כך גם תמונה של 8MB מהטלפון נשלחת לשרת בגודל של עשרות-מאות KB.
export async function resizeImage(file, { maxWidth, maxHeight, quality = 0.85 }) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('אפשר להעלות רק קבצי תמונה');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('לא הצלחנו לקרוא את התמונה'));
      image.src = objectUrl;
    });

    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // רקע לבן לתמונות PNG שקופות (JPEG לא תומך בשקיפות)
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const IMAGE_SIZES = {
  avatar: { maxWidth: 400, maxHeight: 400 },
  cover: { maxWidth: 1500, maxHeight: 600 },
  post: { maxWidth: 1280, maxHeight: 1280 },
};
