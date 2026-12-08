import { useState, useEffect, useCallback } from 'react';
import { Save, Check, Plus, Trash2, Globe, Languages, RefreshCw } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import {
  listFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  createFaqTranslation,
  updateFaqTranslation,
  deleteFaqTranslation,
} from '../api/adminContent';

export default function SettingsPage({ modules = [], token }) {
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

  // Live FAQs State
  const [faqs, setFaqs] = useState([]);
  const [faqLang, setFaqLang] = useState('en');
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqError, setFaqError] = useState('');
  const [faqStatus, setFaqStatus] = useState('');
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqDraft, setFaqDraft] = useState({ question: '', answer: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', display_order: 0 });
  const [saved, setSaved] = useState(false);

  const fetchFaqs = useCallback(async () => {
    if (!token) return;
    setFaqLoading(true);
    setFaqError('');
    try {
      const data = await listFaqs(token);
      setFaqs(data?.faqs || []);
    } catch (err) {
      setFaqError(err.message);
    } finally {
      setFaqLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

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

  const handleAddFaq = async () => {
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    setFaqError('');
    setFaqStatus('');
    try {
      await createFaq(token, {
        language: faqLang,
        question: newFaq.question.trim(),
        answer: newFaq.answer.trim(),
        display_order: Number(newFaq.display_order) || faqs.length,
        is_active: true,
      });
      setNewFaq({ question: '', answer: '', display_order: faqs.length + 1 });
      await fetchFaqs();
      setFaqStatus('FAQ created successfully.');
      setTimeout(() => setFaqStatus(''), 2500);
    } catch (err) {
      setFaqError(err.message);
    }
  };

  const handleToggleFaqActive = async (faq) => {
    setFaqError('');
    try {
      await updateFaq(token, faq.id, {
        display_order: faq.display_order,
        is_active: !faq.is_active,
      });
      await fetchFaqs();
    } catch (err) {
      setFaqError(err.message);
    }
  };

  const handleDeleteFaq = async (faqId) => {
    setFaqError('');
    try {
      await deleteFaq(token, faqId);
      setFaqs((prev) => prev.filter((f) => f.id !== faqId));
      setFaqStatus('FAQ deleted.');
      setTimeout(() => setFaqStatus(''), 2500);
    } catch (err) {
      setFaqError(err.message);
    }
  };

  const startEditFaq = (faq) => {
    const trans = (faq.translations || []).find((t) => t.language === faqLang);
    setEditingFaqId(faq.id);
    setFaqDraft({
      question: trans?.question || '',
      answer: trans?.answer || '',
    });
  };

  const handleSaveFaqTranslation = async (faq) => {
    if (!faqDraft.question.trim() || !faqDraft.answer.trim()) return;
    setFaqError('');
    const existing = (faq.translations || []).find((t) => t.language === faqLang);
    try {
      if (existing) {
        await updateFaqTranslation(token, faq.id, faqLang, {
          question: faqDraft.question.trim(),
          answer: faqDraft.answer.trim(),
        });
      } else {
        await createFaqTranslation(token, faq.id, {
          language: faqLang,
          question: faqDraft.question.trim(),
          answer: faqDraft.answer.trim(),
        });
      }
      setEditingFaqId(null);
      await fetchFaqs();
      setFaqStatus(`Saved ${faqLang.toUpperCase()} FAQ translation.`);
      setTimeout(() => setFaqStatus(''), 2500);
    } catch (err) {
      setFaqError(err.message);
    }
  };

  const handleDeleteFaqTranslation = async (faqId) => {
    setFaqError('');
    try {
      await deleteFaqTranslation(token, faqId, faqLang);
      await fetchFaqs();
      setFaqStatus(`Deleted ${faqLang.toUpperCase()} FAQ translation.`);
      setTimeout(() => setFaqStatus(''), 2500);
    } catch (err) {
      setFaqError(err.message);
    }
  };

  const activeLangObj = LANGUAGES.find((l) => l.id === selectedLang) || LANGUAGES[0];
  const activeFaqLangObj = LANGUAGES.find((l) => l.id === faqLang) || LANGUAGES[0];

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

      {/* Live FAQs Management */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>FAQs Management (Live API)</h2>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Create, translate, toggle active status, or delete FAQs from the backend.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Globe size={15} color="#6b7280" />
            <select
              className="input"
              style={{ width: 200, padding: '6px 10px', fontSize: 13 }}
              value={faqLang}
              onChange={(e) => {
                setFaqLang(e.target.value);
                setEditingFaqId(null);
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} ({l.subLabel})
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-outline" onClick={fetchFaqs} disabled={faqLoading}>
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {faqError && (
          <div style={{ background: '#fdf2f8', color: '#e03b65', padding: '10px 12px', borderRadius: '10px', fontSize: 13 }}>
            {faqError}
          </div>
        )}
        {faqStatus && (
          <div style={{ background: '#ecfdf5', color: '#13565f', padding: '10px 12px', borderRadius: '10px', fontSize: 13, fontWeight: 600 }}>
            {faqStatus}
          </div>
        )}

        {faqLoading ? (
          <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>Loading FAQs from server...</p>
        ) : faqs.length === 0 ? (
          <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>No FAQs found on server yet. Add one below.</p>
        ) : (
          faqs.map((item) => {
            const trans = (item.translations || []).find((t) => t.language === faqLang);
            const fallbackTrans = item.translations?.[0];
            const isEditing = editingFaqId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  background: 'var(--color-bg)',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span className="badge badge-neutral">Order #{item.display_order}</span>
                      <span className={`badge ${trans ? 'badge-green' : 'badge-pink'}`}>
                        {trans ? `${activeFaqLangObj.subLabel} ✓` : `Missing ${activeFaqLangObj.subLabel}`}
                      </span>
                    </div>

                    {isEditing ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                        <input
                          className="input"
                          placeholder={`Question (${faqLang})`}
                          value={faqDraft.question}
                          onChange={(e) => setFaqDraft({ ...faqDraft, question: e.target.value })}
                        />
                        <textarea
                          className="input"
                          rows={2}
                          placeholder={`Answer (${faqLang})`}
                          value={faqDraft.answer}
                          onChange={(e) => setFaqDraft({ ...faqDraft, answer: e.target.value })}
                        />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-teal"
                            style={{ padding: '6px 12px', fontSize: 12.5 }}
                            onClick={() => handleSaveFaqTranslation(item)}
                          >
                            Save {faqLang.toUpperCase()}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: 12.5 }}
                            onClick={() => setEditingFaqId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {trans?.question || fallbackTrans?.question || '(No question)'}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                          {trans?.answer || fallbackTrans?.answer || '(No answer)'}
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.is_active}
                      onClick={() => handleToggleFaqActive(item)}
                      className={`toggle-switch ${item.is_active ? 'on' : ''}`}
                      title={item.is_active ? 'Active' : 'Inactive'}
                    >
                      <span className="toggle-knob" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 10px', fontSize: 12 }}
                      onClick={() => startEditFaq(item)}
                    >
                      {trans ? `Edit ${faqLang.toUpperCase()}` : `+ Add ${faqLang.toUpperCase()}`}
                    </button>
                    {trans && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '6px 8px', fontSize: 12 }}
                        onClick={() => handleDeleteFaqTranslation(item.id)}
                        title={`Delete ${faqLang.toUpperCase()} translation`}
                      >
                        Del {faqLang.toUpperCase()}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 8px', color: '#e03b65' }}
                      onClick={() => handleDeleteFaq(item.id)}
                      title="Delete FAQ"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 90px auto', gap: 10, alignItems: 'center' }}>
          <input
            className="input"
            placeholder={`New FAQ question (${faqLang})...`}
            value={newFaq.question}
            onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
          />
          <input
            className="input"
            placeholder={`Answer (${faqLang})...`}
            value={newFaq.answer}
            onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
          />
          <input
            className="input"
            type="number"
            min={0}
            title="Display Order"
            value={newFaq.display_order}
            onChange={(e) => setNewFaq({ ...newFaq, display_order: e.target.value })}
          />
          <button type="button" className="btn btn-outline" onClick={handleAddFaq}>
            <Plus size={16} />
            <span>Add FAQ</span>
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
