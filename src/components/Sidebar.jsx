import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Gamepad2,
  FolderKanban,
  Layers,
  HelpCircle,
  BarChart3,
  Award,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
} from 'lucide-react';

import { getAdminText } from '../data/translations';

const NAV_ITEMS = [
  // { id: 'dashboard', icon: LayoutDashboard },
  { id: 'users', icon: Users },
  // { id: 'students', icon: GraduationCap },
  { id: 'categories', icon: FolderKanban },
  { id: 'subcategories', icon: Layers },
  { id: 'gameQuestions', icon: HelpCircle },
  // { id: 'modules', icon: Gamepad2 },
  // { id: 'analytics', icon: BarChart3 },
  // { id: 'rewards', icon: Award },
  // { id: 'notifications', icon: Bell },
  { id: 'privacy', icon: ShieldCheck },
  { id: 'settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, onLogout, adminLang = 'en' }) {
  const t = getAdminText(adminLang);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src="/logo.png" alt="Kidi-Life Logo" className="brand-logo" />
        <div className="brand-text">
          <div className="brand-title">Kidi-Life</div>
          <div className="brand-sub">{t.adminConsole}</div>
        </div>
      </div>

      <nav className="nav-list" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span className="nav-label">{t.nav[item.id]}</span>
            </button>
          );
        })}
      </nav>

      <div
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: 14,
          marginTop: 12,
        }}
      >
        <button type="button" onClick={onLogout} className="nav-item">
          <LogOut size={18} />
          <span className="nav-label">{t.signOut}</span>
        </button>
      </div>
    </aside>
  );
}

