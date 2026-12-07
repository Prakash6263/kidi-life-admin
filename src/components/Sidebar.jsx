import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Gamepad2,
  BarChart3,
  Award,
  Settings,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Parents & Educators', icon: Users },
  { id: 'students', label: 'Children & Students', icon: GraduationCap },
  // { id: 'modules', label: 'Games & Modules', icon: Gamepad2 },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'rewards', label: 'Rewards & Plans', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src="/logo.png" alt="Kidi-Life Logo" className="brand-logo" />
        <div className="brand-text">
          <div className="brand-title">Kidi-Life</div>
          <div className="brand-sub">Admin Console</div>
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
              <span className="nav-label">{item.label}</span>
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
          <span className="nav-label">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

