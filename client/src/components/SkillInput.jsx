// Type a skill + Enter (or comma) to add it as a tag. Suggestions come from skills already on the platform.
import { useState } from 'react';
import SkillTag from './SkillTag';

export default function SkillInput({ label, value, onChange, variant, suggestions = [], id }) {
  const [text, setText] = useState('');

  const add = (raw) => {
    const s = raw.trim().toLowerCase();
    if (s && !value.includes(s)) onChange([...value, s]);
    setText('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(text);
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1)); // backspace on empty input removes the last tag
    }
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="skill-input">
        {value.map((s) => (
          <SkillTag key={s} skill={s} variant={variant} onRemove={(x) => onChange(value.filter((v) => v !== x))} />
        ))}
        <input
          id={id}
          list={`${id}-list`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text && add(text)}
          placeholder={value.length ? '' : 'Type a skill and press Enter'}
        />
        <datalist id={`${id}-list`}>
          {suggestions.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}
        </datalist>
      </div>
    </div>
  );
}
