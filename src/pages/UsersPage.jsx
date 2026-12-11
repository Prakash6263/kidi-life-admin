import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { listAdminUsers } from '../api/adminUsers';

export default function UsersPage({ token, searchQuery = '' }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 10;

  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const data = await listAdminUsers(token, {
        role: roleFilter || undefined,
        search: searchQuery.trim() || undefined,
        is_active: activeFilter === '' ? undefined : activeFilter === 'true',
        page,
        limit,
      });
      setUsers(data?.users || []);
      setTotal(data?.total ?? 0);
      setTotalPages(Math.max(1, data?.total_pages ?? 1));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, roleFilter, searchQuery, activeFilter, page, limit]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            { value: '', label: 'All Users' },
            { value: 'parent', label: 'Parents' },
            { value: 'educator', label: 'Educators' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setRoleFilter(item.value);
                setPage(1);
              }}
              className={`btn ${roleFilter === item.value ? 'btn-primary' : 'btn-outline'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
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

          <button type="button" className="btn btn-outline" onClick={fetchUsers} disabled={loading}>
            <RefreshCw size={15} />
            <span>Refresh</span>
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
          }}
        >
          {error}
        </div>
      )}

      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Children</th>
                <th>Verification</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    Loading users from server...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const displayName =
                    user.full_name ||
                    [user.first_name, user.last_name].filter(Boolean).join(' ') ||
                    user.email;
                  const initials = displayName
                    .split(' ')
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((p) => p[0].toUpperCase())
                    .join('');
                  const phoneText = [user.country_code, user.phone].filter(Boolean).join(' ') || '—';
                  const isEducator = (user.role || '').toLowerCase() === 'educator';

                  return (
                    <tr key={user.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {user.profile_image ? (
                            <img
                              src={user.profile_image}
                              alt={displayName}
                              style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 36,
                                height: 36,
                                borderRadius: '50%',
                                background: isEducator ? 'var(--color-purple-50)' : '#ecfdf5',
                                color: isEducator ? 'var(--color-purple-500)' : '#13565f',
                                display: 'grid',
                                placeItems: 'center',
                                fontWeight: 700,
                                fontSize: 12.5,
                                flexShrink: 0,
                              }}
                            >
                              {initials}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--color-navy-950)' }}>{displayName}</div>
                            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-secondary)' }}>{phoneText}</td>
                      <td>
                        <span className={`badge ${isEducator ? 'badge-purple' : 'badge-teal'}`}>
                          {isEducator ? 'Educator' : 'Parent'}
                        </span>
                      </td>
                      <td>{user.child_count ?? 0}</td>
                      <td>
                        {user.is_verified ? (
                          <span className="badge badge-green" style={{ gap: 4 }}>
                            <CheckCircle2 size={12} /> Verified
                          </span>
                        ) : (
                          <span className="badge badge-purple" style={{ gap: 4 }}>
                            <Clock size={12} /> Unverified
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${user.is_active ? 'badge-green' : 'badge-pink'}`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-secondary)', fontSize: 12.5 }}>
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                      </td>
                    </tr>
                  );
                })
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
            Page {page} of {totalPages} ({total} total users)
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
    </div>
  );
}
