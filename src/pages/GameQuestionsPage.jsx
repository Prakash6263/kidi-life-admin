import { useState, useEffect, useCallback } from 'react';
import {
  HelpCircle,
  RefreshCw,
  Edit3,
  Trash2,
  Image as ImageIcon,
  X,
  Check,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import LanguageSelect from '../components/LanguageSelect';
import { listAdminCategories } from '../api/adminCategories';
import { listSubcategoriesByCategory } from '../api/adminSubcategories';
import {
  listGameQuestions,
  createGameQuestion,
  getGameQuestion,
  updateGameQuestion,
  deactivateGameQuestion,
  replaceGameQuestionMedia,
} from '../api/adminGameQuestions';

function tryParseJson(str, fallback = str) {
  if (typeof str !== 'string') return str;
  const trimmed = str.trim();
  if (!trimmed) return undefined;
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function formatJsonValue(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  return JSON.stringify(val, null, 2);
}

function formatFieldLabel(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function StructuredJsonField({ label, value, onChange, placeholder }) {
  const [rawMode, setRawMode] = useState(false);
  const parsed = tryParseJson(value, null);
  const isFlatObject =
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    Object.values(parsed).every((v) => v === null || ['string', 'number', 'boolean'].includes(typeof v));

  if (!rawMode && isFlatObject && Object.keys(parsed).length > 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: 12, fontWeight: 600 }}>{label}</label>
          <button
            type="button"
            onClick={() => setRawMode(true)}
            style={{ background: 'none', border: 'none', fontSize: 11.5, color: 'var(--color-purple-500)', fontWeight: 600, cursor: 'pointer' }}
          >
            Edit Raw JSON
          </button>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 10,
            background: '#f8fafc',
            padding: 12,
            borderRadius: '10px',
            border: '1px solid var(--color-border)',
          }}
        >
          {Object.entries(parsed).map(([k, v]) => (
            <div key={k}>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
                {formatFieldLabel(k)}
              </label>
              <input
                className="input"
                style={{ padding: '7px 10px', fontSize: 13 }}
                value={v ?? ''}
                onChange={(e) => {
                  const nextVal = typeof v === 'number' && e.target.value !== '' && !Number.isNaN(Number(e.target.value))
                    ? Number(e.target.value)
                    : e.target.value;
                  onChange(JSON.stringify({ ...parsed, [k]: nextVal }, null, 2));
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <label style={{ fontSize: 12, fontWeight: 600 }}>{label}</label>
        {isFlatObject && (
          <button
            type="button"
            onClick={() => setRawMode(false)}
            style={{ background: 'none', border: 'none', fontSize: 11.5, color: 'var(--color-teal-700)', fontWeight: 600, cursor: 'pointer' }}
          >
            Use Simple Fields
          </button>
        )}
      </div>
      <textarea
        className="input"
        rows={4}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function GameQuestionsPage({ token, searchQuery = '' }) {
  const [categories, setCategories] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubId, setSelectedSubId] = useState('');
  const [questions, setQuestions] = useState([]);

  const [loadingCats, setLoadingCats] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Create Form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createLang, setCreateLang] = useState('en');
  const [createForm, setCreateForm] = useState({
    question_key: '',
    level_key: 'level_1',
    level_order: 1,
    correct_answer: '',
    is_active: true,
    translations: {
      en: { title: '', instruction: '', localized_content: '' },
    },
  });

  // Edit Modal
  const [editQ, setEditQ] = useState(null);
  const [editLang, setEditLang] = useState('en');
  const [editSaving, setEditSaving] = useState(false);

  // Media Modal
  const [mediaQ, setMediaQ] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [mediaSaving, setMediaSaving] = useState(false);
  const [expandedAnswerId, setExpandedAnswerId] = useState(null);

  const flashStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  useEffect(() => {
    if (!token) return;
    setLoadingCats(true);
    listAdminCategories(token, { page: 1, limit: 100 })
      .then((data) => {
        const list = data?.categories || [];
        setCategories(list);
        if (list.length > 0) setSelectedCatId((prev) => prev || list[0].id);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingCats(false));
  }, [token]);

  useEffect(() => {
    if (!token || !selectedCatId) {
      setSubcategories([]);
      setSelectedSubId('');
      return;
    }
    setLoadingSubs(true);
    listSubcategoriesByCategory(token, selectedCatId, { page: 1, limit: 100 })
      .then((data) => {
        const list = data?.subcategories || [];
        setSubcategories(list);
        setSelectedSubId(list.length > 0 ? list[0].id : '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingSubs(false));
  }, [token, selectedCatId]);

  const fetchQuestions = useCallback(async () => {
    if (!token || !selectedSubId) {
      setQuestions([]);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await listGameQuestions(token, selectedSubId);
      setQuestions(Array.isArray(data) ? data : data?.questions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, selectedSubId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedSubId) return;

    const translationsArr = Object.entries(createForm.translations)
      .filter(([, val]) => val?.title?.trim())
      .map(([lang, val]) => {
        const item = {
          language: lang,
          title: val.title.trim(),
        };
        if (val.instruction?.trim()) item.instruction = val.instruction.trim();
        if (val.localized_content?.trim()) {
          item.localized_content = tryParseJson(val.localized_content, val.localized_content.trim());
        }
        return item;
      });

    if (translationsArr.length === 0) {
      setError('Please enter a title in at least one language.');
      return;
    }

    setCreating(true);
    setError('');
    try {
      await createGameQuestion(token, selectedSubId, {
        question_key: createForm.question_key.trim(),
        level_key: createForm.level_key.trim(),
        level_order: Number(createForm.level_order) || 1,
        correct_answer: tryParseJson(createForm.correct_answer, createForm.correct_answer.trim()),
        is_active: createForm.is_active,
        translations: translationsArr,
      });
      setCreateForm({
        question_key: '',
        level_key: 'level_1',
        level_order: 1,
        correct_answer: '',
        is_active: true,
        translations: { en: { title: '', instruction: '', localized_content: '' } },
      });
      setCreateLang('en');
      setShowCreate(false);
      await fetchQuestions();
      flashStatus('Game question created.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = async (q) => {
    setError('');
    setEditLang('en');
    const buildState = (src) => {
      const transMap = {};
      (src.translations || []).forEach((t) => {
        transMap[t.language] = {
          title: t.title || '',
          instruction: t.instruction || '',
          localized_content: formatJsonValue(t.localized_content),
        };
      });
      return {
        id: src.id,
        question_key: src.question_key || '',
        level_key: src.level_key || '',
        level_order: src.level_order ?? 1,
        question_order: src.question_order ?? '',
        question_type: src.question_type || '',
        correct_answer: formatJsonValue(src.correct_answer),
        config: formatJsonValue(src.config),
        is_active: Boolean(src.is_active),
        translations: transMap,
      };
    };

    setEditQ(buildState(q));
    try {
      const fresh = await getGameQuestion(token, q.id);
      if (fresh) setEditQ(buildState(fresh));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editQ) return;
    setEditSaving(true);
    setError('');
    try {
      const translationsArr = Object.entries(editQ.translations)
        .filter(([, val]) => val?.title?.trim())
        .map(([lang, val]) => {
          const item = { language: lang, title: val.title.trim() };
          if (val.instruction?.trim()) item.instruction = val.instruction.trim();
          if (val.localized_content?.trim()) {
            item.localized_content = tryParseJson(val.localized_content, val.localized_content.trim());
          }
          return item;
        });

      const payload = {
        question_key: editQ.question_key.trim(),
        level_key: editQ.level_key.trim(),
        level_order: Number(editQ.level_order) || 1,
        correct_answer: tryParseJson(editQ.correct_answer, editQ.correct_answer),
        is_active: editQ.is_active,
        translations: translationsArr,
      };
      if (editQ.question_order !== '' && editQ.question_order !== null) {
        payload.question_order = Number(editQ.question_order);
      }
      if (editQ.question_type?.trim()) payload.question_type = editQ.question_type.trim();
      if (editQ.config?.trim()) payload.config = tryParseJson(editQ.config, editQ.config);

      await updateGameQuestion(token, editQ.id, payload);
      setEditQ(null);
      await fetchQuestions();
      flashStatus('Game question updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeactivate = async (q) => {
    setError('');
    try {
      await deactivateGameQuestion(token, q.id);
      await fetchQuestions();
      flashStatus(`Deactivated "${q.question_key}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReplaceMedia = async (e) => {
    e.preventDefault();
    if (!mediaQ || !mediaFile) return;
    setMediaSaving(true);
    setError('');
    try {
      await replaceGameQuestionMedia(token, mediaQ.id, mediaFile);
      if (mediaPreview) URL.revokeObjectURL(mediaPreview);
      setMediaQ(null);
      setMediaFile(null);
      setMediaPreview('');
      await fetchQuestions();
      flashStatus('Game question media replaced.');
    } catch (err) {
      setError(err.message);
    } finally {
      setMediaSaving(false);
    }
  };

  const qSearch = searchQuery.trim().toLowerCase();
  const filtered = questions.filter((q) => {
    if (!qSearch) return true;
    const title = q.translations?.[0]?.title || '';
    return (
      (q.question_key || '').toLowerCase().includes(qSearch) ||
      (q.level_key || '').toLowerCase().includes(qSearch) ||
      title.toLowerCase().includes(qSearch)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Toolbar */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="input"
            style={{ width: 210, padding: '8px 10px', fontSize: 13 }}
            value={selectedCatId}
            disabled={loadingCats}
            onChange={(e) => setSelectedCatId(e.target.value)}
          >
            {categories.length === 0 ? (
              <option value="">No Categories</option>
            ) : (
              categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.translations?.[0]?.title || c.category_key}
                </option>
              ))
            )}
          </select>

          <select
            className="input"
            style={{ width: 230, padding: '8px 10px', fontSize: 13 }}
            value={selectedSubId}
            disabled={loadingSubs}
            onChange={(e) => setSelectedSubId(e.target.value)}
          >
            {subcategories.length === 0 ? (
              <option value="">No Subcategories</option>
            ) : (
              subcategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title || s.category_key}
                </option>
              ))
            )}
          </select>

          <button type="button" className="btn btn-outline" onClick={fetchQuestions} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-teal"
          disabled={!selectedSubId}
          onClick={() => setShowCreate(!showCreate)}
        >
          <HelpCircle size={16} />
          <span>{showCreate ? 'Close Form' : 'Create Game Question'}</span>
        </button>
      </div>

      {error && (
        <div style={{ background: '#fdf2f8', border: '1px solid #fbcfe8', color: '#e03b65', padding: '10px 16px', borderRadius: '12px', fontSize: 13.5 }}>
          {error}
        </div>
      )}

      {statusMsg && (
        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#13565f', padding: '10px 16px', borderRadius: '12px', fontSize: 13.5, fontWeight: 600 }}>
          {statusMsg}
        </div>
      )}

      {/* Create Game Question Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Create Game Question</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Question Key * (lowercase_snake)
              </label>
              <input
                className="input"
                required
                pattern="^[a-z][a-z0-9_]{0,99}$"
                placeholder="e.g. silhouette_l5_q1"
                value={createForm.question_key}
                onChange={(e) => setCreateForm({ ...createForm, question_key: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Level Key * (lowercase_snake)
              </label>
              <input
                className="input"
                required
                pattern="^[a-z][a-z0-9_]{0,99}$"
                placeholder="e.g. level_1"
                value={createForm.level_key}
                onChange={(e) => setCreateForm({ ...createForm, level_key: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Level Order * (min 1)
              </label>
              <input
                className="input"
                type="number"
                min={1}
                required
                value={createForm.level_order}
                onChange={(e) => setCreateForm({ ...createForm, level_order: Number(e.target.value) })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Correct Answer *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. lion:lion,giraffe:giraffe"
                value={createForm.correct_answer}
                onChange={(e) => setCreateForm({ ...createForm, correct_answer: e.target.value })}
              />
            </div>
          </div>

          <LanguageSelect
            label="Translation Language"
            value={createLang}
            onChange={setCreateLang}
            isFilled={(id) => Boolean(createForm.translations[id]?.title?.trim())}
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Question Title ({LANGUAGES.find((l) => l.id === createLang)?.subLabel}) {createLang === 'en' ? '*' : ''}
              </label>
              <input
                className="input"
                required={createLang === 'en'}
                placeholder={`Title (${createLang})...`}
                value={createForm.translations[createLang]?.title || ''}
                onChange={(e) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [createLang]: {
                        ...(prev.translations[createLang] || { title: '', instruction: '', localized_content: '' }),
                        title: e.target.value,
                      },
                    },
                  }))
                }
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Instruction ({LANGUAGES.find((l) => l.id === createLang)?.subLabel})
              </label>
              <input
                className="input"
                placeholder={`Instruction (${createLang})...`}
                value={createForm.translations[createLang]?.instruction || ''}
                onChange={(e) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [createLang]: {
                        ...(prev.translations[createLang] || { title: '', instruction: '', localized_content: '' }),
                        instruction: e.target.value,
                      },
                    },
                  }))
                }
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Localized Content (Optional text or JSON)
            </label>
            <textarea
              className="input"
              rows={2}
              placeholder='Optional JSON or text, e.g. {"hint": "Look closely"}'
              value={createForm.translations[createLang]?.localized_content || ''}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  translations: {
                    ...prev.translations,
                    [createLang]: {
                      ...(prev.translations[createLang] || { title: '', instruction: '', localized_content: '' }),
                      localized_content: e.target.value,
                    },
                  },
                }))
              }
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={createForm.is_active}
                onChange={(e) => setCreateForm({ ...createForm, is_active: e.target.checked })}
              />
              Active immediately
            </label>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Question'}
            </button>
          </div>
        </form>
      )}

      {/* Game Questions Table */}
      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>Level</th>
                <th>Type</th>
                <th>Correct Answer</th>
                <th>Languages</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    Loading game questions...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    No game questions found for this subcategory.
                  </td>
                </tr>
              ) : (
                filtered.map((q) => {
                  const enTrans = (q.translations || []).find((t) => t.language === 'en') || q.translations?.[0];
                  const ansText =
                    typeof q.correct_answer === 'string'
                      ? q.correct_answer
                      : JSON.stringify(q.correct_answer ?? '');

                  return (
                    <tr key={q.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>
                          {enTrans?.title || q.question_key}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                          <code>{q.question_key}</code>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="badge badge-neutral">
                          {q.level_key} (#{q.level_order})
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-purple">{q.question_type || 'standard'}</span>
                      </td>
                      <td style={{ maxWidth: 220 }}>
                        {ansText && ansText.length > 26 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAnswerId(expandedAnswerId === q.id ? null : q.id)
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              textAlign: 'left',
                              cursor: 'pointer',
                              color: 'var(--color-text-primary)',
                              fontSize: 13,
                              wordBreak: 'break-word',
                              whiteSpace: expandedAnswerId === q.id ? 'normal' : 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              maxWidth: expandedAnswerId === q.id ? 260 : 210,
                              display: 'block',
                            }}
                            title={expandedAnswerId === q.id ? 'Click to collapse' : 'Click to show all'}
                          >
                            {ansText}
                          </button>
                        ) : (
                          <span>{ansText || '—'}</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {(q.translations || []).map((t) => (
                            <span key={t.language} className="badge badge-teal">
                              {t.language.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${q.is_active ? 'badge-green' : 'badge-pink'}`}>
                          {q.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => openEditModal(q)}
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => {
                              if (mediaPreview) URL.revokeObjectURL(mediaPreview);
                              setMediaQ(q);
                              setMediaFile(null);
                              setMediaPreview('');
                            }}
                          >
                            <ImageIcon size={13} /> Media
                          </button>
                          {q.is_active && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '6px 8px', color: '#e03b65' }}
                              onClick={() => handleDeactivate(q)}
                              title="Deactivate Question"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Game Question Modal */}
      {editQ && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(12, 28, 54, 0.45)', display: 'grid', placeItems: 'center', padding: 20, zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Update Game Question — {editQ.question_key}</h3>
              <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setEditQ(null)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Question Key</label>
                  <input className="input" value={editQ.question_key} onChange={(e) => setEditQ({ ...editQ, question_key: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Level Key</label>
                  <input className="input" value={editQ.level_key} onChange={(e) => setEditQ({ ...editQ, level_key: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Level Order</label>
                  <input className="input" type="number" min={1} value={editQ.level_order} onChange={(e) => setEditQ({ ...editQ, level_order: Number(e.target.value) })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Question Order</label>
                  <input className="input" type="number" value={editQ.question_order} onChange={(e) => setEditQ({ ...editQ, question_order: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Correct Answer</label>
                  <input className="input" value={editQ.correct_answer} onChange={(e) => setEditQ({ ...editQ, correct_answer: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Question Type</label>
                  <input className="input" value={editQ.question_type} onChange={(e) => setEditQ({ ...editQ, question_type: e.target.value })} />
                </div>
              </div>

              <StructuredJsonField
                label="Config (Optional)"
                value={editQ.config}
                placeholder='Optional JSON config, e.g. {"time_limit": 30}'
                onChange={(val) => setEditQ({ ...editQ, config: val })}
              />

              <LanguageSelect
                label="Translation Language"
                value={editLang}
                onChange={setEditLang}
                isFilled={(id) => Boolean(editQ.translations[id]?.title?.trim())}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                    Title ({LANGUAGES.find((l) => l.id === editLang)?.subLabel})
                  </label>
                  <input
                    className="input"
                    value={editQ.translations[editLang]?.title || ''}
                    onChange={(e) =>
                      setEditQ((prev) => ({
                        ...prev,
                        translations: {
                          ...prev.translations,
                          [editLang]: {
                            ...(prev.translations[editLang] || { title: '', instruction: '', localized_content: '' }),
                            title: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                    Instruction ({LANGUAGES.find((l) => l.id === editLang)?.subLabel})
                  </label>
                  <input
                    className="input"
                    value={editQ.translations[editLang]?.instruction || ''}
                    onChange={(e) =>
                      setEditQ((prev) => ({
                        ...prev,
                        translations: {
                          ...prev.translations,
                          [editLang]: {
                            ...(prev.translations[editLang] || { title: '', instruction: '', localized_content: '' }),
                            instruction: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>
              </div>

              <StructuredJsonField
                label={`Localized Content (${LANGUAGES.find((l) => l.id === editLang)?.subLabel})`}
                value={editQ.translations[editLang]?.localized_content || ''}
                placeholder='Optional JSON or text, e.g. {"object_label": "Token"}'
                onChange={(val) =>
                  setEditQ((prev) => ({
                    ...prev,
                    translations: {
                      ...prev.translations,
                      [editLang]: {
                        ...(prev.translations[editLang] || { title: '', instruction: '', localized_content: '' }),
                        localized_content: val,
                      },
                    },
                  }))
                }
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                  <input type="checkbox" checked={editQ.is_active} onChange={(e) => setEditQ({ ...editQ, is_active: e.target.checked })} />
                  Question Active
                </label>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setEditQ(null)}>Cancel</button>
                  <button type="submit" className="btn btn-teal" disabled={editSaving}>
                    <Check size={15} /> {editSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Replace Media Modal */}
      {mediaQ && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(12, 28, 54, 0.45)', display: 'grid', placeItems: 'center', padding: 20, zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: 460, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Replace Media — {mediaQ.question_key}</h3>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: 6 }}
                onClick={() => {
                  if (mediaPreview) URL.revokeObjectURL(mediaPreview);
                  setMediaQ(null);
                  setMediaFile(null);
                  setMediaPreview('');
                }}
              >
                <X size={16} />
              </button>
            </div>

            {(mediaPreview || mediaQ.media_url) ? (
              <div
                style={{
                  marginBottom: 14,
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid var(--color-border)',
                  background: '#f8fafc',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 10,
                }}
              >
                <img
                  src={mediaPreview || mediaQ.media_url}
                  alt={mediaQ.question_key}
                  style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }}
                />
              </div>
            ) : (
              <div
                style={{
                  marginBottom: 14,
                  padding: '18px 14px',
                  borderRadius: '12px',
                  border: '1px dashed var(--color-border-strong)',
                  background: '#f8fafc',
                  textAlign: 'center',
                  fontSize: 12.5,
                  color: 'var(--color-text-secondary)',
                }}
              >
                {mediaQ.media_s3_key
                  ? 'Media is stored on server (preview URL not provided by API). Choose a new image below to preview & replace.'
                  : 'No image uploaded yet.'}
              </div>
            )}

            <form onSubmit={handleReplaceMedia} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                  New Image *
                </label>
                <input
                  className="input"
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
                    setMediaFile(file);
                    setMediaPreview(file ? URL.createObjectURL(file) : '');
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    if (mediaPreview) URL.revokeObjectURL(mediaPreview);
                    setMediaQ(null);
                    setMediaFile(null);
                    setMediaPreview('');
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-teal" disabled={mediaSaving}>
                  <Check size={15} /> {mediaSaving ? 'Uploading...' : 'Upload Image'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

