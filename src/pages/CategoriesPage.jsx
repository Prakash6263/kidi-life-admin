import { useState, useEffect, useCallback } from 'react';
import {
  FolderPlus,
  RefreshCw,
  Languages,
  Edit3,
  Trash2,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import {
  listAdminCategories,
  getAdminCategory,
  createCategory,
  updateCategory,
  deactivateCategory,
  listCategoryTranslations,
  addCategoryTranslation,
  updateCategoryTranslation,
  deleteCategoryTranslation,
} from '../api/adminCategories';

export default function CategoriesPage({ token, searchQuery = '' }) {
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 10;
  const [langFilter, setLangFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Create Form State
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    category_key: '',
    language: 'en',
    title: '',
    description: '',
    IndianPrice: '',
    otherPrice: '',
    sort_order: 0,
    is_active: true,
    mobileImage: null,
    ipadImage: null,
  });

  // Edit Category Modal State
  const [editCat, setEditCat] = useState(null);
  const [editSaving, setEditSaving] = useState(false);

  // Translations Modal State
  const [transCat, setTransCat] = useState(null);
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

  const flashStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const fetchCategories = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const data = await listAdminCategories(token, {
        page,
        limit,
        language: langFilter || undefined,
        is_active: activeFilter === '' ? undefined : activeFilter === 'true',
        search: searchQuery.trim() || undefined,
      });
      setCategories(data?.categories || []);
      setTotal(data?.total ?? 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, page, limit, langFilter, activeFilter, searchQuery]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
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
      fd.append('IndianPrice', createForm.IndianPrice.trim());
      fd.append('otherPrice', createForm.otherPrice.trim());
      fd.append('sort_order', String(createForm.sort_order ?? 0));
      fd.append('is_active', String(createForm.is_active));
      fd.append('mobileImage', createForm.mobileImage);
      fd.append('ipadImage', createForm.ipadImage);

      await createCategory(token, fd);
      setCreateForm({
        category_key: '',
        language: 'en',
        title: '',
        description: '',
        IndianPrice: '',
        otherPrice: '',
        sort_order: 0,
        is_active: true,
        mobileImage: null,
        ipadImage: null,
      });
      setShowCreate(false);
      await fetchCategories();
      flashStatus('Category created successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = async (cat) => {
    setError('');
    setEditCat({
      id: cat.id,
      category_key: cat.category_key,
      IndianPrice: cat.IndianPrice || '',
      otherPrice: cat.otherPrice || '',
      sort_order: cat.sort_order ?? 0,
      is_active: Boolean(cat.is_active),
    });
    try {
      const fresh = await getAdminCategory(token, cat.id);
      if (fresh) {
        setEditCat({
          id: fresh.id,
          category_key: fresh.category_key,
          IndianPrice: fresh.IndianPrice || '',
          otherPrice: fresh.otherPrice || '',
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
    if (!editCat) return;
    setEditSaving(true);
    setError('');
    try {
      await updateCategory(token, editCat.id, {
        IndianPrice: editCat.IndianPrice,
        otherPrice: editCat.otherPrice,
        sort_order: editCat.sort_order,
        is_active: editCat.is_active,
      });
      setEditCat(null);
      await fetchCategories();
      flashStatus('Category updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeactivate = async (cat) => {
    setError('');
    try {
      await deactivateCategory(token, cat.id);
      await fetchCategories();
      flashStatus(`Deactivated "${cat.category_key}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  const openTranslationsModal = async (cat) => {
    setTransCat(cat);
    setTransLang('en');
    setTransLoading(true);
    setError('');
    try {
      const list = await listCategoryTranslations(token, cat.id);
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
    if (!transCat) return;
    setTransSaving(true);
    setError('');
    try {
      const fd = new FormData();
      if (existingTrans) {
        if (transForm.title.trim()) fd.append('title', transForm.title.trim());
        if (transForm.description.trim()) fd.append('description', transForm.description.trim());
        if (transForm.mobileImage) fd.append('mobileImage', transForm.mobileImage);
        if (transForm.ipadImage) fd.append('ipadImage', transForm.ipadImage);
        await updateCategoryTranslation(token, transCat.id, transLang, fd);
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
        await addCategoryTranslation(token, transCat.id, fd);
        flashStatus(`Added ${transLang.toUpperCase()} translation.`);
      }
      const list = await listCategoryTranslations(token, transCat.id);
      setTransList(Array.isArray(list) ? list : list?.translations || []);
      await fetchCategories();
    } catch (err) {
      setError(err.message);
    } finally {
      setTransSaving(false);
    }
  };

  const handleDeleteTranslation = async () => {
    if (!transCat || !existingTrans) return;
    setTransSaving(true);
    setError('');
    try {
      await deleteCategoryTranslation(token, transCat.id, transLang);
      const list = await listCategoryTranslations(token, transCat.id);
      setTransList(Array.isArray(list) ? list : list?.translations || []);
      setTransForm({ title: '', description: '', mobileImage: null, ipadImage: null });
      await fetchCategories();
      flashStatus(`Deleted ${transLang.toUpperCase()} translation.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setTransSaving(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Toolbar */}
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
            style={{ width: 190, padding: '8px 10px', fontSize: 13 }}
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
            style={{ width: 150, padding: '8px 10px', fontSize: 13 }}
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

          <button type="button" className="btn btn-outline" onClick={fetchCategories} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>

        <button type="button" className="btn btn-teal" onClick={() => setShowCreate(!showCreate)}>
          <FolderPlus size={16} />
          <span>{showCreate ? 'Close Form' : 'Create Category'}</span>
        </button>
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

      {/* Create Category Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Create New Category</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 12,
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Category Key *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. shapes_colors"
                value={createForm.category_key}
                onChange={(e) => setCreateForm({ ...createForm, category_key: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Initial Language *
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
                placeholder="e.g. Shapes & Colors"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Indian Price *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. 299"
                value={createForm.IndianPrice}
                onChange={(e) => setCreateForm({ ...createForm, IndianPrice: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Other Price *
              </label>
              <input
                className="input"
                required
                placeholder="e.g. 4.99"
                value={createForm.otherPrice}
                onChange={(e) => setCreateForm({ ...createForm, otherPrice: e.target.value })}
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
              placeholder="Category description..."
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
              {creating ? 'Creating...' : 'Create Category'}
            </button>
          </div>
        </form>
      )}

      {/* Categories Table */}
      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Pricing (INR / Other)</th>
                <th>Languages</th>
                <th>Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    Loading categories from server...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const primaryTrans =
                    (cat.translations || []).find((t) => t.language === (langFilter || 'en')) ||
                    cat.translations?.[0];
                  return (
                    <tr key={cat.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {primaryTrans?.mobileImage ? (
                            <img
                              src={primaryTrans.mobileImage}
                              alt={primaryTrans.title || cat.category_key}
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: '10px',
                                objectFit: 'cover',
                                background: '#f1f5f9',
                                flexShrink: 0,
                              }}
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
                              {(cat.category_key || 'CT').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>
                              {primaryTrans?.title || cat.category_key}
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                              Key: <code>{cat.category_key}</code>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: 600 }}>₹{cat.IndianPrice}</span> / ${cat.otherPrice}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {(cat.available_languages || []).map((l) => (
                            <span key={l} className="badge badge-purple">
                              {l.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>{cat.sort_order}</td>
                      <td>
                        <span className={`badge ${cat.is_active ? 'badge-green' : 'badge-pink'}`}>
                          {cat.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => openEditModal(cat)}
                            title="Update Category"
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => openTranslationsModal(cat)}
                            title="Manage Translations"
                          >
                            <Languages size={14} /> Translations
                          </button>
                          {cat.is_active && (
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '6px 8px', color: '#e03b65' }}
                              onClick={() => handleDeactivate(cat)}
                              title="Deactivate Category"
                            >
                              <Trash2 size={14} />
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

        {/* Pagination */}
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
            Showing page {page} of {totalPages} ({total} total categories)
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} /> Prev
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '6px 10px' }}
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Category Modal */}
      {editCat && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 28, 54, 0.45)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 440, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700 }}>Update Category: {editCat.category_key}</h3>
              <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setEditCat(null)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                  Indian Price
                </label>
                <input
                  className="input"
                  value={editCat.IndianPrice}
                  onChange={(e) => setEditCat({ ...editCat, IndianPrice: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                  Other Price
                </label>
                <input
                  className="input"
                  value={editCat.otherPrice}
                  onChange={(e) => setEditCat({ ...editCat, otherPrice: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                  Sort Order
                </label>
                <input
                  className="input"
                  type="number"
                  value={editCat.sort_order}
                  onChange={(e) => setEditCat({ ...editCat, sort_order: Number(e.target.value) })}
                />
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={editCat.is_active}
                  onChange={(e) => setEditCat({ ...editCat, is_active: e.target.checked })}
                />
                Category Active
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditCat(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-teal" disabled={editSaving}>
                  <Check size={15} /> {editSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Translations Modal */}
      {transCat && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 28, 54, 0.45)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <div className="card" style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  Translations — {transCat.category_key}
                </h3>
                <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                  {transList.length} / {LANGUAGES.length} languages configured
                </p>
              </div>
              <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setTransCat(null)}>
                <X size={16} />
              </button>
            </div>

            {transLoading ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>Loading translations...</p>
            ) : (
              <form onSubmit={handleSaveTranslation} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <select
                    className="input"
                    style={{ width: 240, padding: '8px 10px', fontSize: 13 }}
                    value={transLang}
                    onChange={(e) => handleSelectTransLang(e.target.value)}
                  >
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
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                    Title *
                  </label>
                  <input
                    className="input"
                    required={!existingTrans}
                    value={transForm.title}
                    onChange={(e) => setTransForm({ ...transForm, title: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
                    Description *
                  </label>
                  <textarea
                    className="input"
                    rows={3}
                    required={!existingTrans}
                    value={transForm.description}
                    onChange={(e) => setTransForm({ ...transForm, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Mobile Image {existingTrans ? '(Optional)' : '*'}
                    </label>
                    <input
                      className="input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setTransForm({ ...transForm, mobileImage: e.target.files?.[0] || null })}
                    />
                    {existingTrans?.mobileImage && (
                      <img
                        src={existingTrans.mobileImage}
                        alt="Mobile"
                        style={{ marginTop: 8, height: 56, borderRadius: 8, objectFit: 'cover' }}
                      />
                    )}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      iPad Image {existingTrans ? '(Optional)' : '*'}
                    </label>
                    <input
                      className="input"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setTransForm({ ...transForm, ipadImage: e.target.files?.[0] || null })}
                    />
                    {existingTrans?.ipadImage && (
                      <img
                        src={existingTrans.ipadImage}
                        alt="iPad"
                        style={{ marginTop: 8, height: 56, borderRadius: 8, objectFit: 'cover' }}
                      />
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  {existingTrans ? (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ color: '#e03b65', borderColor: '#fbcfe8' }}
                      onClick={handleDeleteTranslation}
                      disabled={transSaving}
                    >
                      <Trash2 size={14} /> Delete {transLang.toUpperCase()}
                    </button>
                  ) : (
                    <span />
                  )}
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="button" className="btn btn-outline" onClick={() => setTransCat(null)}>
                      Close
                    </button>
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
    </div>
  );
}

