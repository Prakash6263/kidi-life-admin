import { useState } from 'react';
import { Star, UserPlus } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import LanguageSelect from '../components/LanguageSelect';

const ACCESSIBILITY_PRESETS = [
  'Subtitles On • Low Motion',
  'Audio Prompts • High Contrast',
  'Subtitles On • Extra Time',
  'Visual Schedule Mode',
];

export default function StudentsPage({
  students,
  searchQuery,
  onAddStudent,
  onUpdateAccessibility,
}) {
  const [showForm, setShowForm] = useState(false);
  const [childLang, setChildLang] = useState('en');
  const [newStudent, setNewStudent] = useState({
    age: 6,
    guardian: '',
    educator: 'Franklin Brooks',
    accessibility: ACCESSIBILITY_PRESETS[0],
    translations: { en: { name: '', focusArea: 'ASD Level 1' } },
  });

  const q = searchQuery.trim().toLowerCase();
  const filtered = students.filter(
    (s) =>
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.guardian.toLowerCase().includes(q) ||
      s.educator.toLowerCase().includes(q) ||
      s.focusArea.toLowerCase().includes(q)
  );

  const handleCreate = (e) => {
    e.preventDefault();
    const enData = newStudent.translations.en || {};
    const name = enData.name?.trim() || Object.values(newStudent.translations).find((t) => t?.name?.trim())?.name || '';
    const focusArea = enData.focusArea?.trim() || 'ASD Level 1';
    if (!name || !newStudent.guardian.trim()) return;
    onAddStudent({
      name,
      age: newStudent.age,
      guardian: newStudent.guardian,
      educator: newStudent.educator,
      focusArea,
      accessibility: newStudent.accessibility,
      translations: newStudent.translations,
    });
    setNewStudent({
      age: 6,
      guardian: '',
      educator: 'Franklin Brooks',
      accessibility: ACCESSIBILITY_PRESETS[0],
      translations: { en: { name: '', focusArea: 'ASD Level 1' } },
    });
    setChildLang('en');
    setShowForm(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Child Profiles &amp; Accessibility Setup</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Add child profiles or adjust ASD/NDD accessibility presets synced with the APK.
          </p>
        </div>
        <button type="button" className="btn btn-teal" onClick={() => setShowForm(!showForm)}>
          <UserPlus size={16} />
          <span>{showForm ? 'Close Form' : 'Add Child Profile'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <LanguageSelect
            label="Profile Language"
            value={childLang}
            onChange={setChildLang}
            isFilled={(id) => Boolean(newStudent.translations[id]?.name?.trim())}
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
                Child Name ({LANGUAGES.find((l) => l.id === childLang)?.subLabel})
              </label>
              <input
                className="input"
                required={childLang === 'en'}
                value={newStudent.translations[childLang]?.name || ''}
                onChange={(e) =>
                  setNewStudent((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [childLang]: {
                        ...(prev.translations[childLang] || { name: '', focusArea: '' }),
                        name: e.target.value,
                      },
                    },
                  }))
                }
                placeholder={`e.g. Noah Patel (${childLang})`}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Age</label>
              <input
                className="input"
                type="number"
                min={3}
                max={16}
                required
                value={newStudent.age}
                onChange={(e) => setNewStudent({ ...newStudent, age: Number(e.target.value) })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Parent / Guardian</label>
              <input
                className="input"
                required
                value={newStudent.guardian}
                onChange={(e) => setNewStudent({ ...newStudent, guardian: e.target.value })}
                placeholder="e.g. Priya Patel"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Focus Area ({LANGUAGES.find((l) => l.id === childLang)?.subLabel})
              </label>
              <input
                className="input"
                value={newStudent.translations[childLang]?.focusArea || ''}
                onChange={(e) =>
                  setNewStudent((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [childLang]: {
                        ...(prev.translations[childLang] || { name: '', focusArea: '' }),
                        focusArea: e.target.value,
                      },
                    },
                  }))
                }
                placeholder={`Focus Area (${childLang})`}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Accessibility</label>
              <select
                className="input"
                value={newStudent.accessibility}
                onChange={(e) => setNewStudent({ ...newStudent, accessibility: e.target.value })}
              >
                {ACCESSIBILITY_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Save Child
            </button>
          </div>
        </form>
      )}

      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Child</th>
                <th>Focus Area</th>
                <th>Parent / Guardian</th>
                <th>Educator</th>
                <th>Accessibility Preset</th>
                <th>Stars</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          background: 'var(--color-purple-50)',
                          color: 'var(--color-purple-500)',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 700,
                          fontSize: 13,
                          flexShrink: 0,
                        }}
                      >
                        {student.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>{student.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                          Age {student.age}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{student.focusArea}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{student.guardian}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{student.educator}</td>
                  <td style={{ minWidth: 245 }}>
                    <select
                      aria-label={`Accessibility preset for ${student.name}`}
                      className="input"
                      style={{ padding: '7px 10px', fontSize: 12.5, minWidth: 235 }}
                      value={student.accessibility}
                      onChange={(e) => onUpdateAccessibility(student.id, e.target.value)}
                    >
                      {ACCESSIBILITY_PRESETS.map((preset) => (
                        <option key={preset} value={preset}>
                          {preset}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className="badge badge-teal" style={{ gap: 4 }}>
                      <Star size={12} /> {student.stars}
                    </span>
                  </td>
                  <td style={{ minWidth: 150 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1, height: 7, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${student.progress}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #4cbca6, #6d61f2)',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 12.5, fontWeight: 600, minWidth: 34, textAlign: 'right' }}>
                        {student.progress}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
