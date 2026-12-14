import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Users,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { listAdminUsers, getUserChildren } from '../api/adminUsers';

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

  // Children & Gameplay Progress Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [childrenData, setChildrenData] = useState([]);
  const [targetSummary, setTargetSummary] = useState(null);
  const [childPage, setChildPage] = useState(1);
  const [childTotal, setChildTotal] = useState(0);
  const [childTotalPages, setChildTotalPages] = useState(1);
  const [childLang, setChildLang] = useState('en');
  const [includeLevels, setIncludeLevels] = useState(false);
  const [childLoading, setChildLoading] = useState(false);
  const [childError, setChildError] = useState('');
  const [expandedChildId, setExpandedChildId] = useState(null);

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

  const fetchUserChildren = useCallback(
    async (userId, pg = childPage, lang = childLang, levels = includeLevels) => {
      if (!token || !userId) return;
      setChildLoading(true);
      setChildError('');
      try {
        const data = await getUserChildren(token, userId, {
          page: pg,
          limit: 10,
          include_levels: levels,
          language: lang || undefined,
        });
        setTargetSummary(data?.user || null);
        setChildrenData(data?.children || []);
        setChildTotal(data?.total ?? 0);
        setChildTotalPages(Math.max(1, data?.total_pages ?? 1));
      } catch (err) {
        setChildError(err.message);
      } finally {
        setChildLoading(false);
      }
    },
    [token, childPage, childLang, includeLevels]
  );

  const openChildrenModal = (user) => {
    setSelectedUser(user);
    setChildPage(1);
    setExpandedChildId(null);
    fetchUserChildren(user.id, 1, childLang, includeLevels);
  };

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
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
                    Loading users from server...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 28, color: 'var(--color-text-secondary)' }}>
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
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => openChildrenModal(user)}
                        >
                          <Users size={13} /> {isEducator ? 'Students' : 'Children'} ({user.child_count ?? 0})
                        </button>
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

      {/* Children & Gameplay Progress Modal */}
      {selectedUser && (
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
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 920,
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 700 }}>
                  {targetSummary?.full_name || selectedUser.full_name || selectedUser.email} —{' '}
                  {(selectedUser.role || '').toLowerCase() === 'educator' ? 'Assigned Students' : 'Children'}
                </h3>
                <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                  {childTotal} profile(s) • Detailed gameplay progress &amp; accuracy
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <select
                  className="input"
                  style={{ width: 170, padding: '6px 10px', fontSize: 12.5 }}
                  value={childLang}
                  onChange={(e) => {
                    const nextLang = e.target.value;
                    setChildLang(nextLang);
                    fetchUserChildren(selectedUser.id, childPage, nextLang, includeLevels);
                  }}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label} ({l.subLabel})
                    </option>
                  ))}
                </select>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={includeLevels}
                    onChange={(e) => {
                      const nextLevels = e.target.checked;
                      setIncludeLevels(nextLevels);
                      fetchUserChildren(selectedUser.id, childPage, childLang, nextLevels);
                    }}
                  />
                  Include Levels
                </label>

                <button type="button" className="btn btn-outline" style={{ padding: 6 }} onClick={() => setSelectedUser(null)}>
                  <X size={16} />
                </button>
              </div>
            </div>

            {childError && (
              <div style={{ background: '#fdf2f8', color: '#e03b65', padding: '10px 12px', borderRadius: '10px', fontSize: 13 }}>
                {childError}
              </div>
            )}

            {childLoading ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>Loading children &amp; gameplay progress...</p>
            ) : childrenData.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>No children/students found for this user.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {childrenData.map((child) => {
                  const prog = child.progress || {};
                  const isExpanded = expandedChildId === child.id;
                  const categories = prog.categories || [];
                  const pct = Math.round(prog.overall_percentage ?? 0);

                  return (
                    <div
                      key={child.id}
                      style={{
                        border: '1px solid var(--color-border)',
                        borderRadius: '14px',
                        padding: 16,
                        background: 'var(--color-bg)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {child.profile_image ? (
                            <img
                              src={child.profile_image}
                              alt={child.full_name}
                              style={{ width: 42, height: 42, borderRadius: '12px', objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: '12px',
                                background: 'var(--color-purple-50)',
                                color: 'var(--color-purple-500)',
                                display: 'grid',
                                placeItems: 'center',
                                fontWeight: 700,
                                fontSize: 14,
                              }}
                            >
                              {(child.full_name || 'CH').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--color-navy-950)' }}>
                              {child.full_name}
                            </div>
                            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                              Age {child.age ?? '—'} {child.gender ? `• ${child.gender}` : ''}{' '}
                              {child.learning_goal ? `• Goal: ${child.learning_goal}` : ''}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          {prog.performance_label && (
                            <span className="badge badge-teal">{prog.performance_label}</span>
                          )}
                          <span className="badge badge-purple">
                            {prog.completed_games ?? 0} / {prog.total_games ?? 0} Games
                          </span>
                          <span className="badge badge-green">
                            Avg Accuracy: {Math.round(prog.average_accuracy ?? 0)}%
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => setExpandedChildId(isExpanded ? null : child.id)}
                          >
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            <span>{isExpanded ? 'Hide Details' : 'View Breakdown'}</span>
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${pct}%`,
                              height: '100%',
                              background: 'linear-gradient(90deg, #4cbca6, #6d61f2)',
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 12.5, fontWeight: 700, minWidth: 38, textAlign: 'right' }}>
                          {pct}%
                        </span>
                      </div>

                      {isExpanded && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                          {categories.length === 0 ? (
                            <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                              No category gameplay records yet.
                            </div>
                          ) : (
                            categories.map((cat) => (
                              <div
                                key={cat.category_key}
                                style={{
                                  background: '#ffffff',
                                  border: '1px solid var(--color-border)',
                                  borderRadius: '10px',
                                  padding: 12,
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                                    {cat.category_name || cat.category_key}
                                  </span>
                                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                                    {Math.round(cat.percentage ?? 0)}% • Avg Accuracy {Math.round(cat.average_accuracy ?? 0)}%
                                  </span>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                  {(cat.games || []).map((g) => (
                                    <div
                                      key={g.game_key}
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        fontSize: 12.5,
                                        padding: '6px 10px',
                                        background: '#f8fafc',
                                        borderRadius: '8px',
                                      }}
                                    >
                                      <div>
                                        <span style={{ fontWeight: 600 }}>{g.game_name || g.game_key}</span>
                                        <span style={{ color: 'var(--color-text-secondary)', marginLeft: 8 }}>
                                          ({g.sessions_played ?? 0} sessions)
                                        </span>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className="badge badge-neutral">{g.status}</span>
                                        <span style={{ fontWeight: 600 }}>{Math.round(g.percentage ?? 0)}%</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {childTotalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <span>
                  Page {childPage} of {childTotalPages}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '6px 10px' }}
                    disabled={childPage <= 1}
                    onClick={() => {
                      const next = Math.max(1, childPage - 1);
                      setChildPage(next);
                      fetchUserChildren(selectedUser.id, next, childLang, includeLevels);
                    }}
                  >
                    <ChevronLeft size={15} /> Prev
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '6px 10px' }}
                    disabled={childPage >= childTotalPages}
                    onClick={() => {
                      const next = Math.min(childTotalPages, childPage + 1);
                      setChildPage(next);
                      fetchUserChildren(selectedUser.id, next, childLang, includeLevels);
                    }}
                  >
                    Next <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
