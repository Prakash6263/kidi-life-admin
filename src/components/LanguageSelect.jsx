import { Globe } from 'lucide-react';
import { LANGUAGES } from '../data/languages';

export default function LanguageSelect({ label = 'Language', value, onChange, isFilled }) {
  const filledCount = LANGUAGES.filter((l) => isFilled?.(l.id)).length;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Globe size={15} color="#6b7280" />
        <label style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--color-navy-950)' }}>
          {label}
        </label>
        <select
          className="input"
          style={{ width: 230, padding: '7px 10px', fontSize: 13 }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label} ({l.subLabel}){isFilled?.(l.id) ? ' ✓' : ''}
            </option>
          ))}
        </select>
      </div>
      <span className="badge badge-neutral">
        {filledCount} / {LANGUAGES.length} languages filled
      </span>
    </div>
  );
}

