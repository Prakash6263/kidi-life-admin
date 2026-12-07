import { Bell, Search } from 'lucide-react';
import { getAdminText } from '../data/translations';

export default function Topbar({
  activePage,
  searchQuery,
  onSearchChange,
  adminUser,
  adminLang = 'en',
}) {
  const t = getAdminText(adminLang);
  const meta = t.pages[activePage] || t.pages.dashboard;

  return (
    <header className="topbar">
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-navy-950)' }}>
          {meta.title}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>{meta.subtitle}</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>

        <div style={{ position: 'relative', width: 210 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
            }}
          />
          <input
            className="input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.quickSearch}
            style={{ paddingLeft: 36, paddingTop: 8, paddingBottom: 8 }}
          />
        </div>

        <button
          type="button"
          className="btn btn-outline"
          style={{ padding: '8px 10px', position: 'relative' }}
          title="Notifications"
        >
          <Bell size={18} />
          <span
            style={{
              position: 'absolute',
              top: 6,
              right: 7,
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: 'var(--color-pink-500)',
            }}
          />
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingLeft: 8,
            borderLeft: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'var(--color-navy-950)',
              color: 'var(--color-white)',
              display: 'grid',
              placeItems: 'center',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            AM
          </div>
          <div style={{ lineHeight: 1.25 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{adminUser?.name || 'Admin User'}</div>
            <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>{t.superAdmin}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
