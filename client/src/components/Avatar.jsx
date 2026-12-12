import { mediaUrl } from '../utils/media.js';

// תמונת פרופיל עגולה; בלי תמונה מוצגות האותיות הראשונות של השם
export default function Avatar({ src, name = '', size = 44, className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  const style = { width: size, height: size, fontSize: size * 0.38 };

  return src ? (
    <img className={'avatar ' + className} style={style} src={mediaUrl(src)} alt={name} />
  ) : (
    <span className={'avatar avatar-fallback ' + className} style={style} aria-label={name}>
      {initials || '🙂'}
    </span>
  );
}
