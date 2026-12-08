import { useState } from 'react';
import { Gamepad2, Plus } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import LanguageSelect from '../components/LanguageSelect';

export default function ModulesPage({ modules, searchQuery, onToggleModule, onAddModule }) {
  const [showForm, setShowForm] = useState(false);
  const [modLang, setModLang] = useState('en');
  const [newMod, setNewMod] = useState({
    levels: 12,
    accent: '#4cbca6',
    translations: { en: { title: '', category: 'Cognitive Skills' } },
  });

  const q = searchQuery.trim().toLowerCase();
  const filtered = modules.filter(
    (m) => !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
  );

  const handleCreate = (e) => {
    e.preventDefault();
    const enData = newMod.translations.en || {};
    const title = enData.title?.trim() || Object.values(newMod.translations).find((t) => t?.title?.trim())?.title || '';
    const category = enData.category?.trim() || 'Cognitive Skills';
    if (!title) return;
    onAddModule({
      title,
      category,
      levels: newMod.levels,
      accent: newMod.accent,
      translations: newMod.translations,
    });
    setNewMod({
      levels: 12,
      accent: '#4cbca6',
      translations: { en: { title: '', category: 'Cognitive Skills' } },
    });
    setModLang('en');
    setShowForm(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Learning Modules &amp; Game Availability</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Create new learning games in all 10 APK languages or toggle availability.
          </p>
        </div>
        <button type="button" className="btn btn-teal" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          <span>{showForm ? 'Close Form' : 'Create Learning Module'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <LanguageSelect
            label="Module Language"
            value={modLang}
            onChange={setModLang}
            isFilled={(id) => Boolean(newMod.translations[id]?.title?.trim())}
          />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              alignItems: 'end',
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Module Title ({LANGUAGES.find((l) => l.id === modLang)?.subLabel})
              </label>
              <input
                className="input"
                required={modLang === 'en'}
                placeholder={`e.g. Sound Safari (${modLang})`}
                value={newMod.translations[modLang]?.title || ''}
                onChange={(e) =>
                  setNewMod((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [modLang]: {
                        ...(prev.translations[modLang] || { title: '', category: '' }),
                        title: e.target.value,
                      },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Category ({LANGUAGES.find((l) => l.id === modLang)?.subLabel})
              </label>
              <input
                className="input"
                required={modLang === 'en'}
                placeholder={`Category (${modLang})`}
                value={newMod.translations[modLang]?.category || ''}
                onChange={(e) =>
                  setNewMod((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [modLang]: {
                        ...(prev.translations[modLang] || { title: '', category: '' }),
                        category: e.target.value,
                      },
                    },
                  }))
                }
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Levels</label>
              <input
                className="input"
                type="number"
                min={1}
                required
                value={newMod.levels}
                onChange={(e) => setNewMod({ ...newMod, levels: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Theme Color</label>
              <select
                className="input"
                value={newMod.accent}
                onChange={(e) => setNewMod({ ...newMod, accent: e.target.value })}
              >
                <option value="#4cbca6">Teal (#4CBCA6)</option>
                <option value="#6d61f2">Purple (#6D61F2)</option>
                <option value="#e03b65">Pink (#E03B65)</option>
                <option value="#00a63e">Green (#00A63E)</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Add Module
            </button>
          </div>
        </form>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 18,
        }}
      >
        {filtered.map((mod) => (
          <div key={mod.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: `${mod.accent}1a`,
                  color: mod.accent,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Gamepad2 size={20} />
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={mod.enabled}
                onClick={() => onToggleModule(mod.id)}
                className={`toggle-switch ${mod.enabled ? 'on' : ''}`}
                title={mod.enabled ? 'Disable game in APK' : 'Enable game in APK'}
              >
                <span className="toggle-knob" />
              </button>
            </div>

            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>{mod.title}</h3>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{mod.category}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
              <span className="badge badge-neutral">{mod.levels} Levels</span>
              <span className={`badge ${mod.enabled ? 'badge-green' : 'badge-pink'}`}>
                {mod.enabled ? 'Available in APK' : 'Hidden'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
