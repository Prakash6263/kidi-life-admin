import { useState } from 'react';
import { UserPlus, CheckCircle2, Clock, Ban, Globe } from 'lucide-react';
import { LANGUAGES } from '../data/languages';

export default function UsersPage({ users, searchQuery, onToggleStatus, onAddUser }) {
  const [roleFilter, setRoleFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Parent', plan: 'Starter', language: 'en' });

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim()) return;
    onAddUser(newUser);
    setNewUser({ name: '', email: '', role: 'Parent', plan: 'Starter' });
    setShowAddForm(false);
  };

  const renderStatusBadge = (status) => {
    if (status === 'Verified') {
      return (
        <span className="badge badge-green" style={{ gap: 4 }}>
          <CheckCircle2 size={12} /> Verified
        </span>
      );
    }
    if (status === 'Pending') {
      return (
        <span className="badge badge-purple" style={{ gap: 4 }}>
          <Clock size={12} /> Pending
        </span>
      );
    }
    return (
      <span className="badge badge-pink" style={{ gap: 4 }}>
        <Ban size={12} /> Suspended
      </span>
    );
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
        <div style={{ display: 'flex', gap: 8 }}>
          {['All', 'Parent', 'Educator'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`btn ${roleFilter === role ? 'btn-primary' : 'btn-outline'}`}
            >
              {role === 'All' ? 'All Users' : `${role}s`}
            </button>
          ))}
        </div>

        <button type="button" className="btn btn-teal" onClick={() => setShowAddForm(!showAddForm)}>
          <UserPlus size={16} />
          <span>{showAddForm ? 'Close Form' : 'Add Parent / Educator'}</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Full Name</label>
            <input
              className="input"
              required
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              placeholder="e.g. Sarah Jenkins"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Email</label>
            <input
              className="input"
              type="email"
              required
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              placeholder="sarah@kidilife.app"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Role</label>
            <select
              className="input"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="Parent">Parent</option>
              <option value="Educator">Educator</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Plan</label>
            <select
              className="input"
              value={newUser.plan}
              onChange={(e) => setNewUser({ ...newUser, plan: e.target.value })}
            >
              <option value="Starter">Starter</option>
              <option value="Premium Family">Premium Family</option>
              <option value="Educator Pro">Educator Pro</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              <Globe size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              APK Language
            </label>
            <select
              className="input"
              value={newUser.language}
              onChange={(e) => setNewUser({ ...newUser, language: e.target.value })}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} ({l.subLabel})
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Create Account
          </button>
        </form>
      )}

      <div className="card-table">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Children / Students</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{user.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>{user.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${user.role === 'Educator' ? 'badge-purple' : 'badge-teal'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>{user.childrenCount}</td>
                  <td>{user.plan}</td>
                  <td>{renderStatusBadge(user.status)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: 12.5 }}
                      onClick={() => onToggleStatus(user.id)}
                    >
                      {user.status === 'Verified' ? 'Suspend' : 'Verify'}
                    </button>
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

