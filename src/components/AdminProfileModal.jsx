import { useState, useEffect } from 'react';
import { X, Check, User } from 'lucide-react';
import { getAdminProfile, updateAdminProfile } from '../api/adminAuth';

export default function AdminProfileModal({ token, adminUser, onUpdated, onClose }) {
  const [form, setForm] = useState({
    first_name: adminUser?.first_name || '',
    last_name: adminUser?.last_name || '',
    email: adminUser?.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) return;
    setLoading(true);
    getAdminProfile(token)
      .then((profile) => {
        if (!active) return;
        setForm({
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          email: profile.email || '',
        });
        onUpdated(profile);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      const updated = await updateAdminProfile(token, {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim() || null,
        email: form.email.trim(),
      });
      onUpdated(updated);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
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
      <div className="card" style={{ width: '100%', maxWidth: 460, padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                background: '#ecfdf5',
                color: '#13565f',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <User size={19} />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Admin Profile</h2>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                GET / PUT `/api/v1/admin/auth/profile`
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {loading && (
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 12 }}>
            Loading profile from server...
          </p>
        )}

        {error && (
          <div
            style={{
              background: '#fdf2f8',
              border: '1px solid #fbcfe8',
              color: '#e03b65',
              padding: '10px 12px',
              borderRadius: '10px',
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        {saved && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#13565f',
              padding: '10px 12px',
              borderRadius: '10px',
              fontSize: 13,
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Check size={15} /> Profile updated successfully.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              First Name
            </label>
            <input
              className="input"
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Last Name
            </label>
            <input
              className="input"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
              Email
            </label>
            <input
              className="input"
              type="email"
              readOnly
              value={form.email}
              style={{ background: '#f8fafc', color: 'var(--color-text-secondary)', cursor: 'not-allowed' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Close
            </button>
            <button type="submit" className="btn btn-teal" disabled={saving}>
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

