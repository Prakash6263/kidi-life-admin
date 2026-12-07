import { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Globe,
  Mail,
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
} from 'lucide-react';
import { PRIVACY_POLICY_CONTENT } from '../data/privacyPolicyData';
import { LANGUAGES } from '../data/mockData';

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

export default function PrivacyPolicyPage() {
  const [lang, setLang] = useState('en');
  const [htmlMap, setHtmlMap] = useState(() => {
    const map = {
      en: sectionsToHtml(PRIVACY_POLICY_CONTENT.en),
      fr: sectionsToHtml(PRIVACY_POLICY_CONTENT.fr),
    };
    LANGUAGES.forEach((l) => {
      if (!map[l.id]) {
        map[l.id] = `<h3>PRIVACY POLICY — KIDILIFE (${l.label} / ${l.subLabel})</h3><p>Enter or paste the ${l.subLabel} (${l.label}) Privacy Policy content here...</p>`;
      }
    });
    return map;
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const editorRef = useRef(null);

  const currentMeta = PRIVACY_POLICY_CONTENT[lang] || PRIVACY_POLICY_CONTENT.en;

  useEffect(() => {
    if (editorRef.current && !previewMode) {
      editorRef.current.innerHTML = htmlMap[lang];
    }
  }, [lang, previewMode]);

  const execCmd = (command, value = null) => {
    if (previewMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setHtmlMap((prev) => ({ ...prev, [lang]: editorRef.current.innerHTML }));
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      setHtmlMap((prev) => ({ ...prev, [lang]: editorRef.current.innerHTML }));
    }
  };

  const handleSave = () => {
    if (editorRef.current && !previewMode) {
      setHtmlMap((prev) => ({ ...prev, [lang]: editorRef.current.innerHTML }));
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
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
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-navy-950)' }}>
              {currentMeta.title}
            </h2>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                fontSize: 12.5,
                color: 'var(--color-text-secondary)',
                marginTop: 2,
              }}
            >
              <span>{currentMeta.lastUpdated}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Mail size={13} /> {currentMeta.contactEmail}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Globe size={15} color="#6b7280" />
            <select
              className="input"
              style={{ width: 190, padding: '7px 10px', fontSize: 13 }}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} ({l.subLabel})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setPreviewMode(!previewMode)}
          >
            {previewMode ? <Edit3 size={15} /> : <Eye size={15} />}
            <span>{previewMode ? 'Back to Editor' : 'Preview'}</span>
          </button>

          <button type="button" className="btn btn-teal" onClick={handleSave}>
            <Check size={15} />
            <span>Save Policy</span>
          </button>
        </div>
      </div>

      {saved && (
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
          Privacy Policy ({lang.toUpperCase()}) saved successfully.
        </div>
      )}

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
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('bold')}
              title="Bold"
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('italic')}
              title="Italic"
            >
              <Italic size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('underline')}
              title="Underline"
            >
              <Underline size={15} />
            </button>

            <div style={{ width: 1, height: 22, background: 'var(--color-border)', margin: '0 4px' }} />

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('formatBlock', 'h3')}
              title="Section Heading"
            >
              <Heading2 size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('insertUnorderedList')}
              title="Bullet List"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('insertOrderedList')}
              title="Numbered List"
            >
              <ListOrdered size={15} />
            </button>

            <div style={{ width: 1, height: 22, background: 'var(--color-border)', margin: '0 4px' }} />

            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('undo')}
              title="Undo"
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              onClick={() => execCmd('redo')}
              title="Redo"
            >
              <Redo2 size={15} />
            </button>
          </div>
        )}

        {previewMode ? (
          <div
            className="policy-editor-body"
            style={{ padding: '26px 28px', minHeight: 520 }}
            dangerouslySetInnerHTML={{ __html: htmlMap[lang] }}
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
              minHeight: 520,
              outline: 'none',
            }}
          />
        )}
      </div>
    </div>
  );
}
