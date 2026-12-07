import { useState } from 'react';
import { Save, Check, Plus, Trash2 } from 'lucide-react';
import { INITIAL_FAQS, INITIAL_PRIVACY_POLICY } from '../data/mockData';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    language: 'English (US)',
    subtitlesDefault: true,
    pushNotifications: true,
    lowStimulationMode: true,
    supportEmail: 'support@kidilife.app',
  });
  const [faqs, setFaqs] = useState(INITIAL_FAQS);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [privacyPolicy, setPrivacyPolicy] = useState(INITIAL_PRIVACY_POLICY);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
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

  return (
    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 840 }}>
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
            <option value="English (US)">English (US)</option>
            <option value="English (UK)">English (UK)</option>
            <option value="Spanish">Spanish</option>
            <option value="Hindi">Hindi</option>
            <option value="French">French</option>
          </select>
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

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>Privacy Policy</h2>
        <textarea
          className="input"
          rows={4}
          value={privacyPolicy}
          onChange={(e) => setPrivacyPolicy(e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button type="submit" className="btn btn-teal">
          <Save size={16} />
          <span>Save All Settings</span>
        </button>
        {saved && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-green-600)', fontSize: 13.5, fontWeight: 600 }}>
            <Check size={16} /> Settings saved
          </span>
        )}
      </div>
    </form>
  );
}
