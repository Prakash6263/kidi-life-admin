import { useState, useEffect, useCallback } from 'react';
import {
  Layers,
  RefreshCw,
  Languages,
  Edit3,
  Trash2,
  X,
  Check,
  Film,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { listAdminCategories } from '../api/adminCategories';
import {
  listSubcategoriesByCategory,
  createSubcategory,
  getSubcategory,
  updateSubcategoryState,
  deactivateSubcategory,
  listSubcategoryTranslations,
  addSubcategoryTranslation,
  updateSubcategoryTranslation,
  deleteSubcategoryTranslation,
  listSubcategoryContents,
  createSubcategoryContent,
  updateSubcategoryContent,
  deleteSubcategoryContent,
} from '../api/adminSubcategories';

export default function SubcategoriesPage({ token, searchQuery = '' }) {
  const [categories, setCategories] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [subcategories, setSubcategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 10;
  const [langFilter, setLangFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loadingCats, setLoadingCats] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Create Subcategory Form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    category_key: '',
    language: 'en',
    title: '',
    description: '',
    sort_order: 0,
    is_active: true,
    mobileImage: null,
    ipadImage: null,
  });

  // Edit Subcategory State Modal
  const [editSub, setEditSub] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  // Translations Modal
  const [transSub, setTransSub] = useState(null);
  const [transList, setTransList] = useState([]);
  const [transLang, setTransLang] = useState('en');
  const [transForm, setTransForm] = useState({
    title: '',
    description: '',
    mobileImage: null,
    ipadImage: null,
  });
  const [transLoading, setTransLoading] = useState(false);
  const [transSaving, setTransSaving] = useState(false);

  // Contents Modal
  const [contentSub, setContentSub] = useState(null);
  const [contents, setContents] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);
  const [showContentForm, setShowContentForm] = useState(false);
  const [editingContentId, setEditingContentId] = useState(null);
  const [contentForm, setContentForm] = useState({
    title: '',
    description: '',
    sort_order: 0,
    is_active: true,
    video: null,
    audio: null,
    thumbnail: null,
  });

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
        if (list.length > 0) {
          setSelectedCatId((prev) => prev || list[0].id);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingCats(false));
  }, [token]);

  const fetchSubcategories = useCallback(async () => {
    if (!token || !selectedCatId) return;
    setLoading(true);
    setError('');
    try {
      const data = await listSubcategoriesByCategory(token, selectedCatId, {
        page,
        limit,
        language: langFilter || undefined,
        is_active: activeFilter === '' ? undefined : activeFilter === 'true',
      });
      setSubcategories(data?.subcategories || []);
      setTotal(data?.total ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, selectedCatId, page, limit, langFilter, activeFilter]);

  useEffect(() => {
    fetchSubcategories();
  }, [fetchSubcategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedCatId) {
      setError('Select a parent category first.');
      return;
    }
    if (!createForm.mobileImage || !createForm.ipadImage) {
      setError('Both Mobile Image and iPad Image are required.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('category_key', createForm.category_key.trim());
      fd.append('language', createForm.language);
      fd.append('title', createForm.title.trim());
      fd.append('description', createForm.description.trim());
      fd.append('sort_order', String(createForm.sort_order ?? 0));
      fd.append('is_active', String(createForm.is_active));
      fd.append('mobileImage', createForm.mobileImage);
      fd.append('ipadImage', createForm.ipadImage);

      await createSubcategory(token, selectedCatId, fd);
      setCreateForm({
        category_key: '',
        language: 'en',
        title: '',
        description: '',
        sort_order: 0,
        is_active: true,
        mobileImage: null,
        ipadImage: null,
      });
      setShowCreate(false);
      await fetchSubcategories();
      flashStatus('Subcategory created successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = async (sub) => {
    setError('');
    setEditSub({
      id: sub.id,
      title: sub.title || sub.category_key,
      sort_order: sub.sort_order ?? 0,
      is_active: Boolean(sub.is_active),
    });
    try {
      const fresh = await getSubcategory(token, sub.id);
      if (fresh) {
        setEditSub({
          id: fresh.id,
          title: fresh.title || fresh.category_key,
          sort_order: fresh.sort_order ?? 0,
          is_active: Boolean(fresh.is_active),
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editSub) return;
    setEditSaving(true);
    setError('');
    try {
      await updateSubcategoryState(token, editSub.id, {
        sort_order: editSub.sort_order,
        is_active: editSub.is_active,
      });
      setEditSub(null);
      await fetchSubcategories();
      flashStatus('Subcategory state updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeactivate = async (sub) => {
    setError('');
    try {
      await deactivateSubcategory(token, sub.id);
      await fetchSubcategories();
      flashStatus(`Deactivated "${sub.title || sub.category_key}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  // Translations Handlers
  const openTranslationsModal = async (sub) => {
    setTransSub(sub);
    setTransLang('en');
    setTransLoading(true);
    setError('');
    try {
      const list = await listSubcategoryTranslations(token, sub.id);
      const items = Array.isArray(list) ? list : list?.translations || [];
      setTransList(items);
      const enItem = items.find((t) => t.language === 'en');
      setTransForm({
        title: enItem?.title || '',
        description: enItem?.description || '',
        mobileImage: null,
        ipadImage: null,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setTransLoading(false);
    }
  };

  const handleSelectTransLang = (langId) => {
    setTransLang(langId);
    const found = transList.find((t) => t.language === langId);
    setTransForm({
      title: found?.title || '',
      description: found?.description || '',
      mobileImage: null,
      ipadImage: null,
    });
  };

  const existingTrans = transList.find((t) => t.language === transLang);

  const handleSaveTranslation = async (e) => {
    e.preventDefault();
    if (!transSub) return;
    setTransSaving(true);
    setError('');
    try {
      const fd = new FormData();
      if (existingTrans) {
        if (transForm.title.trim()) fd.append('title', transForm.title.trim());
        if (transForm.description.trim()) fd.append('description', transForm.description.trim());
        if (transForm.mobileImage) fd.append('mobileImage', transForm.mobileImage);
        if (transForm.ipadImage) fd.append('ipadImage', transForm.ipadImage);
        await updateSubcategoryTranslation(token, transSub.id, transLang, fd);
        flashStatus(`Updated ${transLang.toUpperCase()} translation.`);
      } else {
        if (!transForm.mobileImage || !transForm.ipadImage) {
          setError('Mobile Image and iPad Image are required when adding a new translation.');
          setTransSaving(false);
          return;
        }
        fd.append('language', transLang);
        fd.append('title', transForm.title.trim());
        fd.append('description', transForm.description.trim());
        fd.append('mobileImage', transForm.mobileImage);
        fd.append('ipadImage', transForm.ipadImage);
        await addSubcategoryTranslation(token, transSub.id, fd);
        flashStatus(`Added ${transLang.toUpperCase()} translation.`);
      }
      const list = await listSubcategoryTranslations(token, transSub.id);
      setTransList(Array.isArray(list) ? list : list?.translations || []);
      await fetchSubcategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setTransSaving(false);
    }
  };

  const handleDeleteTranslation = async () => {
    if (!transSub || !existingTrans) return;
    setTransSaving(true);
    setError('');
    try {
      await deleteSubcategoryTranslation(token, transSub.id, transLang);
      const list = await listSubcategoryTranslations(token, transSub.id);
      setTransList(Array.isArray(list) ? list : list?.translations || []);
      setTransForm({ title: '', description: '', mobileImage: null, ipadImage: null });
      await fetchSubcategories();
      flashStatus(`Deleted ${transLang.toUpperCase()} translation.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setTransSaving(false);
    }
  };

  // Contents Handlers
  const resetContentForm = () => {
    setEditingContentId(null);
    setShowContentForm(false);
    setContentForm({
      title: '',
      description: '',
      sort_order: contents.length,
      is_active: true,
      video: null,
      audio: null,
      thumbnail: null,
    });
  };

  const openContentsModal = async (sub) => {
    setContentSub(sub);
    setContentLoading(true);
    setError('');
    setEditingContentId(null);
    setShowContentForm(false);
    try {
      const data = await listSubcategoryContents(token, sub.id);
      const items = data?.items || [];
      setContents(items);
      setContentForm({
        title: '',
        description: '',
        sort_order: items.length,
        is_active: true,
        video: null,
        audio: null,
        thumbnail: null,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setContentLoading(false);
    }
  };

  const handleSaveContent = async (e) => {
    e.preventDefault();
    if (!contentSub) return;
    setContentSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('title', contentForm.title.trim());
      fd.append('description', contentForm.description.trim());
      fd.append('sort_order', String(contentForm.sort_order ?? 0));
      fd.append('is_active', String(contentForm.is_active));
      if (contentForm.video) fd.append('video', contentForm.video);
      if (contentForm.audio) fd.append('audio', contentForm.audio);
      if (contentForm.thumbnail) fd.append('thumbnail', contentForm.thumbnail);

      if (editingContentId) {
        await updateSubcategoryContent(token, contentSub.id, editingContentId, fd);
        flashStatus('Content updated.');
      } else {
        await createSubcategoryContent(token, contentSub.id, fd);
        flashStatus('Content created.');
      }

      const data = await listSubcategoryContents(token, contentSub.id);
      setContents(data?.items || []);
      resetContentForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setContentSaving(false);
    }
  };

  const handleDeleteContent = async (contentId) => {
    if (!contentSub) return;
    setError('');
    try {
      await deleteSubcategoryContent(token, contentSub.id, contentId);
      setContents((prev) => prev.filter((c) => c.id !== contentId));
      flashStatus('Content deleted.');
    } catch (err) {
      setError(err.message);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredSubs = subcategories.filter(
    (s) =>
      !q ||
      (s.title || '').toLowerCase().includes(q) ||
      (s.category_key || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q)
  );

  const totalPages = Math.max(1, Math.ceil(total / limit));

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
            style={{ width: 220, padding: '8px 10px', fontSize: 13 }}
            value={selectedCatId}
            disabled={loadingCats}
            onChange={(e) => {
              setSelectedCatId(e.target.value);
              setPage(1);
            }}
          >
            {categories.length === 0 ? (
              <option value="">No Categories Found</option>
            ) : (
              categories.map((c) => {
                const label = c.translations?.[0]?.title || c.category_key;
                return (
                  <option key={c.id} value={c.id}>
                    {label} ({c.category_key})
                  </option>
                );
              })
            )}
          </select>

          <select
            className="input"
            style={{ width: 175, padding: '8px 10px', fontSize: 13 }}
            value={langFilter}
            onChange={(e) => {
              setLangFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Languages</option>
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label} ({l.subLabel})
              </option>
            ))}
          </select>

          <select
            className="input"
            style={{ width: 145, padding: '8px 10px', fontSize: 13 }}
            value={activeFilter}
            onChange={(e) => {
              setActiveFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Status</option>
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
          </select>

          <button type="button" className="btn btn-outline" onClick={fetchSubcategories} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-teal"
          disabled={!selectedCatId}
          onClick={() => setShowCreate(!showCreate)}
        >
          <Layers size={16} />
          <span>{showCreate ? 'Close Form' : 'Create Subcategory'}</span>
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

      {/* Create Subcategory Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Create Game-Mapped Subcategory</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Subcategory Key *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. match_letter"
                value={createForm.category_key}
                onChange={(e) => setCreateForm({ ...createForm, category_key: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Language *
              </label>
              <select
                className="input"
                value={createForm.language}
                onChange={(e) => setCreateForm({ ...createForm, language: e.target.value })}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label} ({l.subLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Title *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. Match Letter to Sound"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Sort Order
              </label>
              <input
                className="input"
                type="number"
                value={createForm.sort_order}
                onChange={(e) => setCreateForm({ ...createForm, sort_order: Number(e.target.value) })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Mobile Image *
              </label>
              <input
                className="input"
                type="file"
                accept="image/*"
                required
                onChange={(e) => setCreateForm({ ...createForm, mobileImage: e.target.files?.[0] || null })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                iPad Image *
              </label>
              <input
                className="input"
                type="file"
                accept="image/*"
                required
                onChange={(e) => setCreateForm({ ...createForm, ipadImage: e.target.files?.[0] || null })}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Description *
            </label>
            <textarea
              className="input"
              rows={2}
              required
              placeholder="Subcategory description..."
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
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
              {creating ? 'Creating...' : 'Create Subcategory'}
            </button>
          </div>
        </form>
      )}

      {/* Subcategories Table */}
      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subcategory</th>
                <th>Language</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    Loading subcategories...
                  </td>
                </tr>
              ) : filteredSubs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    No subcategories found for this category.
                  </td>
                </tr>
              ) : (
                filteredSubs.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {sub.mobileImage ? (
                          <img
                            src={sub.mobileImage}
                            alt={sub.title || sub.category_key}
                            style={{ width: 42, height: 42, borderRadius: '10px', objectFit: 'cover', background: '#f1f5f9', flexShrink: 0 }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: '10px',
                              background: 'var(--color-purple-50)',
                              color: 'var(--color-purple-500)',
                              display: 'grid',
                              placeItems: 'center',
                              fontWeight: 700,
                              fontSize: 12,
                              flexShrink: 0,
                            }}
                          >
                            {(sub.category_key || 'SC').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>
                            {sub.title || sub.category_key}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                            Key: <code>{sub.category_key}</code>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-purple">{(sub.language || 'en').toUpperCase()}</span>
                    </td>
                    <td>{sub.sort_order}</td>
                    <td>
                      <span className={`badge ${sub.is_active ? 'badge-green' : 'badge-pink'}`}>
                        {sub.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => openEditModal(sub)}
                        >
                          <Edit3 size={14} /> State
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => openTranslationsModal(sub)}
                        >
                          <Languages size={14} /> Translations
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => openContentsModal(sub)}
                        >
                          <Film size={14} /> Contents
                        </button>
                        {sub.is_active && (
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 8px', color: '#e03b65' }}
                            onClick={() => handleDeactivate(sub)}
                            title="Deactivate Subcategory"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13,
            color: 'var(--color-text-secondary)',
          }}
        >
          <span>
            Page {page} of {totalPages} ({total} subcategories)
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft size={15} /> Prev
            </button>
            <button type="button" className="btn btn-outline" style={{ padding: '6px 10px' }} disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Subcategory State Modal */}
      {editSub && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(12, 28, 54, 0.45)', display: 'grid', placeItems: 'center', padding: 20, zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: 420, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Update State — {editSub.title}</h3>
              <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setEditSub(null)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                  Sort Order
                </label>
                <input
                  className="input"
                  type="number"
                  value={editSub.sort_order}
                  onChange={(e) => setEditSub({ ...editSub, sort_order: Number(e.target.value) })}
                />
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={editSub.is_active}
                  onChange={(e) => setEditSub({ ...editSub, is_active: e.target.checked })}
                />
                Subcategory Active
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditSub(null)}>Cancel</button>
                <button type="submit" className="btn btn-teal" disabled={editSaving}>
                  <Check size={15} /> {editSaving ? 'Saving...' : 'Save State'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Translations Modal */}
      {transSub && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(12, 28, 54, 0.45)', display: 'grid', placeItems: 'center', padding: 20, zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>Subcategory Translations — {transSub.title || transSub.category_key}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                  {transList.length} / {LANGUAGES.length} languages configured
                </p>
              </div>
              <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setTransSub(null)}>
                <X size={16} />
              </button>
            </div>

            {transLoading ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>Loading translations...</p>
            ) : (
              <form onSubmit={handleSaveTranslation} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <select className="input" style={{ width: 240, padding: '8px 10px', fontSize: 13 }} value={transLang} onChange={(e) => handleSelectTransLang(e.target.value)}>
                    {LANGUAGES.map((l) => {
                      const has = transList.some((t) => t.language === l.id);
                      return (
                        <option key={l.id} value={l.id}>
                          {l.label} ({l.subLabel}){has ? ' ✓' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <span className={`badge ${existingTrans ? 'badge-green' : 'badge-neutral'}`}>
                    {existingTrans ? 'Existing Translation' : 'New Translation'}
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Title *</label>
                  <input className="input" required={!existingTrans} value={transForm.title} onChange={(e) => setTransForm({ ...transForm, title: e.target.value })} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Description *</label>
                  <textarea className="input" rows={3} required={!existingTrans} value={transForm.description} onChange={(e) => setTransForm({ ...transForm, description: e.target.value })} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Mobile Image {existingTrans ? '(Optional)' : '*'}
                    </label>
                    <input className="input" type="file" accept="image/*" onChange={(e) => setTransForm({ ...transForm, mobileImage: e.target.files?.[0] || null })} />
                    {existingTrans?.mobileImage && (
                      <img src={existingTrans.mobileImage} alt="Mobile" style={{ marginTop: 8, height: 56, borderRadius: 8, objectFit: 'cover' }} />
                    )}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      iPad Image {existingTrans ? '(Optional)' : '*'}
                    </label>
                    <input className="input" type="file" accept="image/*" onChange={(e) => setTransForm({ ...transForm, ipadImage: e.target.files?.[0] || null })} />
                    {existingTrans?.ipadImage && (
                      <img src={existingTrans.ipadImage} alt="iPad" style={{ marginTop: 8, height: 56, borderRadius: 8, objectFit: 'cover' }} />
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  {existingTrans ? (
                    <button type="button" className="btn btn-outline" style={{ color: '#e03b65', borderColor: '#fbcfe8' }} onClick={handleDeleteTranslation} disabled={transSaving}>
                      <Trash2 size={14} /> Delete {transLang.toUpperCase()}
                    </button>
                  ) : (
                    <span />
                  )}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" className="btn btn-outline" onClick={() => setTransSub(null)}>Close</button>
                    <button type="submit" className="btn btn-teal" disabled={transSaving}>
                      <Check size={15} /> {transSaving ? 'Saving...' : existingTrans ? 'Update Translation' : 'Add Translation'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Subcategory Contents Modal */}
      {contentSub && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(12, 28, 54, 0.45)', display: 'grid', placeItems: 'center', padding: 20, zIndex: 50 }}>
          <div className="card" style={{ width: '100%', maxWidth: 880, maxHeight: '90vh', overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>Subcategory Contents — {contentSub.title || contentSub.category_key}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                  {contents.length} item(s) • Manage videos, audio, and thumbnails for this subcategory.
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-teal"
                  style={{ padding: '7px 12px', fontSize: 13 }}
                  onClick={() => {
                    if (showContentForm) {
                      resetContentForm();
                    } else {
                      setEditingContentId(null);
                      setShowContentForm(true);
                    }
                  }}
                >
                  <Plus size={15} /> {showContentForm ? 'Close Form' : 'Add Content'}
                </button>
                <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setContentSub(null)}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Create / Edit Content Form (Collapsible) */}
            {showContentForm && (
              <form onSubmit={handleSaveContent} style={{ background: 'var(--color-bg)', padding: 16, borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>
                {editingContentId ? 'Edit Content Item' : 'Add New Content Item'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Title *</label>
                  <input className="input" required value={contentForm.title} onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Sort Order</label>
                  <input className="input" type="number" value={contentForm.sort_order} onChange={(e) => setContentForm({ ...contentForm, sort_order: Number(e.target.value) })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Video</label>
                  <input className="input" type="file" accept="video/*" onChange={(e) => setContentForm({ ...contentForm, video: e.target.files?.[0] || null })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Audio</label>
                  <input className="input" type="file" accept="audio/*" onChange={(e) => setContentForm({ ...contentForm, audio: e.target.files?.[0] || null })} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Thumbnail</label>
                  <input className="input" type="file" accept="image/*" onChange={(e) => setContentForm({ ...contentForm, thumbnail: e.target.files?.[0] || null })} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Description *</label>
                <textarea className="input" rows={2} required value={contentForm.description} onChange={(e) => setContentForm({ ...contentForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
                  <input type="checkbox" checked={contentForm.is_active} onChange={(e) => setContentForm({ ...contentForm, is_active: e.target.checked })} />
                  Active
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline" onClick={resetContentForm}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-teal" disabled={contentSaving}>
                    <Plus size={15} /> {contentSaving ? 'Saving...' : editingContentId ? 'Update Content' : 'Save Content'}
                  </button>
                </div>
              </div>
            </form>
            )}

            {/* Contents List */}
            {contentLoading ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>Loading contents...</p>
            ) : contents.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>No contents added yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Content</th>
                      <th>Media</th>
                      <th>Order</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contents.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {item.thumbnail_url && (
                              <img src={item.thumbnail_url} alt={item.title} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />
                            )}
                            <div>
                              <div style={{ fontWeight: 600 }}>{item.title}</div>
                              <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{item.description}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontSize: 12 }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {item.video_url && (
                              <a href={item.video_url} target="_blank" rel="noreferrer" className="badge badge-teal">
                                Video
                              </a>
                            )}
                            {item.audio_url && (
                              <a href={item.audio_url} target="_blank" rel="noreferrer" className="badge badge-purple">
                                Audio
                              </a>
                            )}
                          </div>
                        </td>
                        <td>{item.sort_order}</td>
                        <td>
                          <span className={`badge ${item.is_active ? 'badge-green' : 'badge-pink'}`}>
                            {item.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '5px 8px', fontSize: 12 }}
                              onClick={() => {
                                setEditingContentId(item.id);
                                setShowContentForm(true);
                                setContentForm({
                                  title: item.title || '',
                                  description: item.description || '',
                                  sort_order: item.sort_order ?? 0,
                                  is_active: Boolean(item.is_active),
                                  video: null,
                                  audio: null,
                                  thumbnail: null,
                                });
                              }}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '5px 8px', color: '#e03b65' }}
                              onClick={() => handleDeleteContent(item.id)}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

