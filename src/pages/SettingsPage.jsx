import { useState } from 'react';
import { Save, Check, Plus, Trash2, Globe, Languages } from 'lucide-react';
import { INITIAL_FAQS, LANGUAGES } from '../data/mockData';

export default function SettingsPage({ modules = [] }) {
  const [settings, setSettings] = useState({
    language: 'en',
    subtitlesDefault: true,
    pushNotifications: true,
    lowStimulationMode: true,
    supportEmail: 'Contact@kidi.life',
  });
  const [enabledLangs, setEnabledLangs] = useState(() =>
    LANGUAGES.reduce((acc, l) => ({ ...acc, [l.id]: true }), {})
  );
  const [selectedLang, setSelectedLang] = useState('fr');
  const [moduleTranslations, setModuleTranslations] = useState(() => {
    const initial = {};
    modules.forEach((m) => {
      initial[m.id] = {
        en: { title: m.title, category: m.category },
      };
    });
    return initial;
  });

  const [faqs, setFaqs] = useState(INITIAL_FAQS);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleToggleLang = (id) => {
    setEnabledLangs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTranslationChange = (moduleId, field, value) => {
    setModuleTranslations((prev) => ({
      ...prev,
      [moduleId]: {
        ...(prev[moduleId] || {}),
        [selectedLang]: {
          ...(prev[moduleId]?.[selectedLang] || { title: '', category: '' }),
          [field]: value,
        },
      },
    }));
  };

  const handleAddFaq = () => {
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    setFaqs((prev) => [
      ...prev,
      { id: `FAQ-${Date.now()}`, question: newFaq.question.trim(), answer: newFaq.answer.trim() },
    ]);
    setNewFaq({ question: '', answer: '' });
  };

  const handleRemoveFaq = (id) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const activeLangObj = LANGUAGES.find((l) => l.id === selectedLang) || LANGUAGES[0];

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 980 }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>App Language &amp; Accessibility Defaults</h2>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Default App Language
          </label>
          <select
            className="input"
            value={settings.language}
            onChange={(e) => setSettings({ ...settings, language: e.target.value })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label} ({l.subLabel})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Supported APK Languages ({Object.values(enabledLangs).filter(Boolean).length} / {LANGUAGES.length} Active)
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: 10,
            }}
          >
            {LANGUAGES.map((l) => {
              const active = !!enabledLangs[l.id];
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleToggleLang(l.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: `1px solid ${active ? '#4cbca6' : 'var(--color-border)'}`,
                    background: active ? '#ecfdf5' : 'var(--color-white)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--color-navy-950)' }}>
                      {l.label}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>
                      {l.subLabel} ({l.id})
                    </div>
                  </div>
                  <span className={`badge ${active ? 'badge-green' : 'badge-neutral'}`}>
                    {active ? 'On' : 'Off'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Subtitles Enabled by Default</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Automatically display captions in Watch &amp; Learn and Educational Videos.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.subtitlesDefault}
            onClick={() => setSettings({ ...settings, subtitlesDefault: !settings.subtitlesDefault })}
            className={`toggle-switch ${settings.subtitlesDefault ? 'on' : ''}`}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>ASD Low-Stimulation Mode</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Reduce rapid transitions and bright flashes for sensory-sensitive learners.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.lowStimulationMode}
            onClick={() => setSettings({ ...settings, lowStimulationMode: !settings.lowStimulationMode })}
            className={`toggle-switch ${settings.lowStimulationMode ? 'on' : ''}`}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Push Notifications</div>
            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Send daily routine reminders and milestone alerts to Parents &amp; Educators.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.pushNotifications}
            onClick={() => setSettings({ ...settings, pushNotifications: !settings.pushNotifications })}
            className={`toggle-switch ${settings.pushNotifications ? 'on' : ''}`}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
            Support Contact Email
          </label>
          <input
            className="input"
            type="email"
            value={settings.supportEmail}
            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
          />
        </div>
      </div>

      {/* All Modules Language Data Editor */}
      <div className="card-table">
        <div
          style={{
            padding: '18px 22px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Languages size={20} color="#6d61f2" />
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>All Modules Language Data</h2>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                Fill module titles and categories for each of the 10 APK languages.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={16} color="#6b7280" />
            <select
              className="input"
              style={{ width: 220, padding: '7px 12px' }}
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} — {l.subLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Default (English)</th>
                <th>{activeLangObj.label} Title ({activeLangObj.id})</th>
                <th>{activeLangObj.label} Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((mod) => {
                const entry = moduleTranslations[mod.id]?.[selectedLang] || { title: '', category: '' };
                const isFilled = Boolean(entry.title?.trim() && entry.category?.trim());
                return (
                  <tr key={mod.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 600 }}>{mod.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                        {mod.category}
                      </div>
                    </td>
                    <td style={{ minWidth: 220 }}>
                      <input
                        className="input"
                        style={{ padding: '7px 10px', fontSize: 13 }}
                        placeholder={`Title in ${activeLangObj.subLabel}...`}
                        value={entry.title}
                        onChange={(e) => handleTranslationChange(mod.id, 'title', e.target.value)}
                      />
                    </td>
                    <td style={{ minWidth: 200 }}>
                      <input
                        className="input"
                        style={{ padding: '7px 10px', fontSize: 13 }}
                        placeholder={`Category in ${activeLangObj.subLabel}...`}
                        value={entry.category}
                        onChange={(e) => handleTranslationChange(mod.id, 'category', e.target.value)}
                      />
                    </td>
                    <td>
                      <span className={`badge ${isFilled ? 'badge-green' : 'badge-neutral'}`}>
                        {isFilled ? 'Filled' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQs Management */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>FAQs Management</h2>
        {faqs.map((item) => (
          <div
            key={item.id}
            style={{
              background: 'var(--color-bg)',
              padding: '12px 14px',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{item.question}</div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                {item.answer}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 8px' }}
              onClick={() => handleRemoveFaq(item.id)}
              title="Remove FAQ"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'center' }}>
          <input
            className="input"
            placeholder="New FAQ question..."
            value={newFaq.question}
            onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
          />
          <input
            className="input"
            placeholder="Answer..."
            value={newFaq.answer}
            onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
          />
          <button type="button" className="btn btn-outline" onClick={handleAddFaq}>
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="submit" className="btn btn-teal">
          <Save size={16} />
          <span>Save All Settings</span>
        </button>
        {saved && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-green-600)', fontSize: 13.5, fontWeight: 600 }}>
            <Check size={16} /> Settings &amp; Language Data saved
          </span>
        )}
      </div>
    </form>
  );
}
