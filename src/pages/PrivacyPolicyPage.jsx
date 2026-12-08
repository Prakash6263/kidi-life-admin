import { useState, useRef, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Globe,
  Check,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Undo2,
  Redo2,
  Eye,
  Edit3,
  Trash2,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { PRIVACY_POLICY_CONTENT } from '../data/privacyPolicyData';
import { LANGUAGES } from '../data/languages';
import {
  getPrivacyPolicy,
  createPrivacyPolicyTranslation,
  updatePrivacyPolicyTranslation,
  deletePrivacyPolicyTranslation,
} from '../api/adminContent';

function sectionsToHtml(policy) {
  return policy.sections
    .map((sec) => {
      const paras = (sec.body || []).map((p) => `<p>${p}</p>`).join('');
      const bullets =
        sec.bullets && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
          : '';
      const footer = sec.footer ? `<p><strong>${sec.footer}</strong></p>` : '';
      return `<h3>${sec.heading}</h3>${paras}${bullets}${footer}`;
    })
    .join('');
}

export default function PrivacyPolicyPage({ token }) {
  const [lang, setLang] = useState('en');
  const [serverMap, setServerMap] = useState({});
  const [draftMap, setDraftMap] = useState({});
  const [previewMode, setPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const editorRef = useRef(null);

  const loadPolicy = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const data = await getPrivacyPolicy(token);
      const map = {};
      (data?.translations || []).forEach((item) => {
        map[item.language] = {
          id: item.id,
          title: item.title || '',
          content: item.content || '',
        };
      });
      setServerMap(map);
      setDraftMap((prev) => {
        const next = { ...prev };
        Object.keys(map).forEach((k) => {
          next[k] = { title: map[k].title, content: map[k].content };
        });
        return next;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPolicy();
  }, [loadPolicy]);

  const currentDraft = draftMap[lang] || {
    title: serverMap[lang]?.title || PRIVACY_POLICY_CONTENT[lang]?.title || `PRIVACY POLICY — KIDILIFE (${lang.toUpperCase()})`,
    content: serverMap[lang]?.content || '',
  };

  useEffect(() => {
    if (editorRef.current && !previewMode) {
      if (editorRef.current.innerHTML !== currentDraft.content) {
        editorRef.current.innerHTML = currentDraft.content || '';
      }
    }
  }, [lang, previewMode, serverMap]);

  const isSavedOnServer = Boolean(serverMap[lang]);

  const setDraftField = (field, value) => {
    setDraftMap((prev) => ({
      ...prev,
      [lang]: {
        ...currentDraft,
        [field]: value,
      },
    }));
  };

  const execCmd = (command, value = null) => {
    if (previewMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setDraftField('content', editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      setDraftField('content', editorRef.current.innerHTML);
    }
  };

  const handleLoadTemplate = () => {
    const template = PRIVACY_POLICY_CONTENT[lang];
    const langObj = LANGUAGES.find((l) => l.id === lang);
    const title = template
      ? template.title
      : `PRIVACY POLICY — KIDILIFE (${langObj?.label || lang})`;
    const content = template
      ? sectionsToHtml(template)
      : `<h3>PRIVACY POLICY — KIDILIFE (${langObj?.label || lang})</h3><p>Enter ${langObj?.subLabel || lang} privacy policy content here.</p>`;

    setDraftMap((prev) => ({
      ...prev,
      [lang]: { title, content },
    }));
    if (editorRef.current && !previewMode) {
      editorRef.current.innerHTML = content;
    }
  };

  const handleSave = async () => {
    const contentHtml =
      editorRef.current && !previewMode ? editorRef.current.innerHTML : currentDraft.content;
    const title = currentDraft.title?.trim();
    if (!title || !contentHtml?.trim()) {
      setError('Title and content are required.');
      return;
    }

    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      if (isSavedOnServer) {
        const updated = await updatePrivacyPolicyTranslation(token, lang, {
          title,
          content: contentHtml,
        });
        setServerMap((prev) => ({
          ...prev,
          [lang]: { id: updated.id, title: updated.title, content: updated.content },
        }));
        setStatusMsg(`Updated ${lang.toUpperCase()} privacy policy translation.`);
      } else {
        await createPrivacyPolicyTranslation(token, {
          language: lang,
          title,
          content: contentHtml,
        });
        await loadPolicy();
        setStatusMsg(`Created ${lang.toUpperCase()} privacy policy translation.`);
      }
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isSavedOnServer) return;
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      await deletePrivacyPolicyTranslation(token, lang);
      setServerMap((prev) => {
        const next = { ...prev };
        delete next[lang];
        return next;
      });
      setDraftMap((prev) => {
        const next = { ...prev };
        delete next[lang];
        return next;
      });
      if (editorRef.current) editorRef.current.innerHTML = '';
      setStatusMsg(`Deleted ${lang.toUpperCase()} privacy policy translation.`);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1020 }}>
      {/* Header Card */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              background: '#ecfdf5',
              color: '#13565f',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <ShieldCheck size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-navy-950)' }}>
                Privacy Policy Editor
              </h2>
              <span className={`badge ${isSavedOnServer ? 'badge-green' : 'badge-neutral'}`}>
                {isSavedOnServer ? 'Saved on Server' : 'Not Created Yet'}
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginTop: 2 }}>
              {Object.keys(serverMap).length} / {LANGUAGES.length} translations stored in backend
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Globe size={15} color="#6b7280" />
            <select
              className="input"
              style={{ width: 210, padding: '7px 10px', fontSize: 13 }}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} ({l.subLabel}){serverMap[l.id] ? ' ✓' : ''}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="btn btn-outline" onClick={loadPolicy} disabled={loading}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>

          <button type="button" className="btn btn-outline" onClick={handleLoadTemplate}>
            <FileText size={14} />
            <span>Load Template</span>
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setPreviewMode(!previewMode)}
          >
            {previewMode ? <Edit3 size={15} /> : <Eye size={15} />}
            <span>{previewMode ? 'Editor' : 'Preview'}</span>
          </button>

          {isSavedOnServer && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ color: '#e03b65', borderColor: '#fbcfe8' }}
              onClick={handleDelete}
              disabled={saving}
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          )}

          <button type="button" className="btn btn-teal" onClick={handleSave} disabled={saving}>
            <Check size={15} />
            <span>{saving ? 'Saving...' : isSavedOnServer ? 'Update Policy' : 'Create Policy'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            background: '#fdf2f8',
            border: '1px solid #fbcfe8',
            color: '#e03b65',
            padding: '10px 16px',
            borderRadius: '12px',
            fontSize: 13.5,
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}

      {statusMsg && (
        <div
          style={{
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#13565f',
            padding: '10px 16px',
            borderRadius: '12px',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}

      {/* Title Input */}
      <div className="card" style={{ padding: '16px 20px' }}>
        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
          Policy Title ({LANGUAGES.find((l) => l.id === lang)?.subLabel})
        </label>
        <input
          className="input"
          value={currentDraft.title}
          onChange={(e) => setDraftField('title', e.target.value)}
          placeholder="PRIVACY POLICY — KIDILIFE"
        />
      </div>

      {/* Rich Text Editor Card */}
      <div className="card-table" style={{ background: '#ffffff' }}>
        {!previewMode && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 6,
              padding: '10px 16px',
              background: '#f8fafc',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('bold')} title="Bold">
              <Bold size={15} />
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('italic')} title="Italic">
              <Italic size={15} />
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('underline')} title="Underline">
              <Underline size={15} />
            </button>

            <div style={{ width: 1, height: 22, background: 'var(--color-border)', margin: '0 4px' }} />

            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('formatBlock', 'h3')} title="Section Heading">
              <Heading2 size={15} />
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('insertUnorderedList')} title="Bullet List">
              <List size={15} />
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('insertOrderedList')} title="Numbered List">
              <ListOrdered size={15} />
            </button>

            <div style={{ width: 1, height: 22, background: 'var(--color-border)', margin: '0 4px' }} />

            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('undo')} title="Undo">
              <Undo2 size={15} />
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => execCmd('redo')} title="Redo">
              <Redo2 size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div style={{ padding: '36px 28px', color: 'var(--color-text-secondary)', fontSize: 14 }}>
            Loading privacy policy from server...
          </div>
        ) : previewMode ? (
          <div
            className="policy-editor-body"
            style={{ padding: '26px 28px', minHeight: 440 }}
            dangerouslySetInnerHTML={{
              __html: currentDraft.content || '<p>No content yet for this language. Click Load Template or switch to Editor.</p>',
            }}
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            className="policy-editor-body"
            style={{
              padding: '26px 28px',
              minHeight: 440,
              outline: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
}
