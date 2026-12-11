import { useEffect, useState } from 'react';

// celebration: { text, id } - ה-id חייב להשתנות בכל פעם (למשל Date.now()), אחרת אותה הודעה פעמיים ברצף לא תפעיל שוב את האנימציה

export default function Celebration({ celebration }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!celebration) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [celebration]);

  if (!visible || !celebration) return null;

  return (
    <div className="celebration-toast" key={celebration.id}>
      <span className="celebration-emoji">🎉</span>
      {celebration.text}
    </div>
  );
}
