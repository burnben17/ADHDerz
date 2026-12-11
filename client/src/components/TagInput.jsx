import { useState } from 'react';

export default function TagInput({ value = [], onChange, placeholder, variant }) {
  const [draft, setDraft] = useState('');

  function commit() {
    const clean = draft.trim();
    if (!clean) return;
    if (!value.includes(clean)) onChange([...value, clean]);
    setDraft('');
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  function removeTag(tag) {
    onChange(value.filter((t) => t !== tag));
  }

  return (
    <div className="tag-input-box">
      {value.map((tag) => (
        <span key={tag} className={'tag-chip' + (variant === 'accent' ? ' accent' : '')}>
          {tag}
          <button type="button" onClick={() => removeTag(tag)} aria-label={`הסר ${tag}`}>
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        placeholder={placeholder}
      />
    </div>
  );
}
