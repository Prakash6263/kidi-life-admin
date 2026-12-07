import { useState } from 'react';
import { Gamepad2, Plus } from 'lucide-react';

export default function ModulesPage({ modules, searchQuery, onToggleModule, onAddModule }) {
  const [showForm, setShowForm] = useState(false);
  const [newMod, setNewMod] = useState({
    title: '',
    category: 'Cognitive Skills',
    levels: 12,
    accent: '#4cbca6',
  });

  const q = searchQuery.trim().toLowerCase();
  const filtered = modules.filter(
    (m) => !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
  );

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newMod.title.trim()) return;
    onAddModule(newMod);
    setNewMod({ title: '', category: 'Cognitive Skills', levels: 12, accent: '#4cbca6' });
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
            Create new learning games or toggle availability in the Kidi-Life APK.
          </p>
        </div>
        <button type="button" className="btn btn-teal" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          <span>{showForm ? 'Close Form' : 'Create Learning Module'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Module Title</label>
            <input
              className="input"
              required
              placeholder="e.g. Sound Safari"
              value={newMod.title}
              onChange={(e) => setNewMod({ ...newMod, title: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Category</label>
            <input
              className="input"
              required
              value={newMod.category}
              onChange={(e) => setNewMod({ ...newMod, category: e.target.value })}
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
