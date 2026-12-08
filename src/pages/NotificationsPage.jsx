import { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import LanguageSelect from '../components/LanguageSelect';

export default function NotificationsPage({ notifications = [], onSendNotification }) {
  const [lang, setLang] = useState('en');
  const [audience, setAudience] = useState('All Users');
  const [type, setType] = useState('App Update');
  const [translations, setTranslations] = useState({
    en: { title: '', message: '' },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const enData = translations.en || {};
    const title = enData.title?.trim() || Object.values(translations).find((t) => t?.title?.trim())?.title || '';
    const message = enData.message?.trim() || Object.values(translations).find((t) => t?.message?.trim())?.message || '';
    if (!title || !message) return;

    onSendNotification({
      title,
      message,
      audience,
      type,
      translations,
    });
    setTranslations({ en: { title: '', message: '' } });
    setLang('en');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bell size={20} color="#4cbca6" />
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Send Push Notification</h2>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Broadcast announcements, routine reminders, or updates to Parents and Educators.
            </p>
          </div>
        </div>

        <LanguageSelect
          label="Notification Language"
          value={lang}
          onChange={setLang}
          isFilled={(id) => Boolean(translations[id]?.title?.trim() && translations[id]?.message?.trim())}
        />

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Title ({LANGUAGES.find((l) => l.id === lang)?.subLabel})
            </label>
            <input
              className="input"
              required={lang === 'en'}
              placeholder={`Notification title (${lang})...`}
              value={translations[lang]?.title || ''}
              onChange={(e) =>
                setTranslations((prev) => ({
                  ...prev,
                  [lang]: { ...(prev[lang] || { title: '', message: '' }), title: e.target.value },
                }))
              }
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Target Audience
            </label>
            <select className="input" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="All Users">All Users (Parents &amp; Educators)</option>
              <option value="Parents Only">Parents Only</option>
              <option value="Educators Only">Educators Only</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Category
            </label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="App Update">App Update</option>
              <option value="Daily Routine">Daily Routine</option>
              <option value="Milestone Alert">Milestone Alert</option>
              <option value="Report Alert">Report Alert</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            Message ({LANGUAGES.find((l) => l.id === lang)?.subLabel})
          </label>
          <textarea
            className="input"
            rows={2}
            required={lang === 'en'}
            placeholder={`Write notification message (${lang})...`}
            value={translations[lang]?.message || ''}
            onChange={(e) =>
              setTranslations((prev) => ({
                ...prev,
                [lang]: { ...(prev[lang] || { title: '', message: '' }), message: e.target.value },
              }))
            }
          />
        </div>

        <div>
          <button type="submit" className="btn btn-teal">
            <Send size={15} />
            <span>Send Notification</span>
          </button>
        </div>
      </form>

      <div className="card-table">
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Notification History</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Notification</th>
                <th>Audience</th>
                <th>Category</th>
                <th>Sent At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((n) => (
                <tr key={n.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>{n.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{n.message}</div>
                  </td>
                  <td>
                    <span className="badge badge-purple">{n.audience}</span>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{n.type}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-secondary)' }}>{n.sentAt}</td>
                  <td>
                    <span className="badge badge-green">{n.status}</span>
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

