import { useState, useEffect } from 'react';
import LoginView from './components/LoginView';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import AdminProfileModal from './components/AdminProfileModal';
import { getStoredToken, getAdminProfile, clearStoredToken } from './api/adminAuth';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import StudentsPage from './pages/StudentsPage';
import CategoriesPage from './pages/CategoriesPage';
import SubcategoriesPage from './pages/SubcategoriesPage';
import GameQuestionsPage from './pages/GameQuestionsPage';
import ModulesPage from './pages/ModulesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import RewardsPage from './pages/RewardsPage';
import NotificationsPage from './pages/NotificationsPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [authToken, setAuthToken] = useState(() => getStoredToken());
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(getStoredToken()));
  const [profileOpen, setProfileOpen] = useState(false);
  const [activePage, setActivePage] = useState('categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminLang, setAdminLang] = useState('en');

  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [modules, setModules] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [transactions] = useState([]);

  useEffect(() => {
    if (!authToken || adminUser) {
      setCheckingAuth(false);
      return;
    }
    let active = true;
    getAdminProfile(authToken)
      .then((profile) => {
        if (active) setAdminUser(profile);
      })
      .catch(() => {
        if (active) {
          clearStoredToken();
          setAuthToken(null);
          setAdminUser(null);
        }
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [authToken, adminUser]);

  if (checkingAuth) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--color-navy-950)', fontWeight: 600 }}>
        Verifying admin session...
      </div>
    );
  }

  if (!adminUser || !authToken) {
    return (
      <LoginView
        onLogin={({ token, admin }) => {
          setAuthToken(token);
          setAdminUser(admin);
        }}
      />
    );
  }

  const handleToggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Verified' ? 'Suspended' : 'Verified' } : u
      )
    );
  };

  const handleAddUser = (newUser) => {
    setUsers((prev) => [
      {
        id: `USR-${100 + prev.length + 1}`,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        childrenCount: newUser.role === 'Educator' ? 5 : 1,
        plan: newUser.plan,
        status: 'Verified',
        joined: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const handleToggleModule = (id) => {
    setModules((prev) => prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)));
  };

  const handleAddModule = (newMod) => {
    setModules((prev) => [
      {
        id: `MOD-${prev.length + 1}`,
        title: newMod.title,
        category: newMod.category,
        levels: Number(newMod.levels) || 10,
        completionRate: 0,
        enabled: true,
        accent: newMod.accent || '#4cbca6',
        translations: newMod.translations || {},
      },
      ...prev,
    ]);
  };

  const handleToggleReward = (id) => {
    setRewards((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  const handleAddReward = (newReward) => {
    setRewards((prev) => [
      {
        id: `REW-${prev.length + 1}`,
        name: newReward.name,
        criteria: newReward.criteria,
        awarded: 0,
        active: true,
        translations: newReward.translations || {},
      },
      ...prev,
    ]);
  };

  const handleAddSubscription = (newSub) => {
    setSubscriptions((prev) => [
      ...prev,
      {
        id: `SUB-${prev.length + 1}`,
        plan: newSub.plan,
        price: newSub.price,
        maxChildren: Number(newSub.maxChildren) || 1,
        accessType: newSub.accessType || 'all',
        includedGames: newSub.accessType === 'selected' ? newSub.includedGames : [],
        subscribers: 0,
        status: 'Active',
        translations: newSub.translations || {},
      },
    ]);
  };

  const handleToggleSubscription = (id) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    );
  };

  const handleSendNotification = (newNotif) => {
    setNotifications((prev) => [
      {
        id: `NTF-${100 + prev.length + 1}`,
        title: newNotif.title,
        message: newNotif.message,
        audience: newNotif.audience,
        type: newNotif.type,
        sentAt: new Date().toLocaleString(),
        status: 'Delivered',
      },
      ...prev,
    ]);
  };

  const handleAddStudent = (newStudent) => {
    setStudents((prev) => [
      {
        id: `STU-${200 + prev.length + 1}`,
        name: newStudent.name,
        age: newStudent.age,
        guardian: newStudent.guardian,
        educator: newStudent.educator,
        focusArea: newStudent.focusArea,
        accessibility: newStudent.accessibility,
        progress: 0,
        stars: 0,
      },
      ...prev,
    ]);
  };

  const handleUpdateAccessibility = (id, accessibility) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, accessibility } : s))
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case 'users':
        return <UsersPage token={authToken} searchQuery={searchQuery} />;
      case 'students':
        return (
          <StudentsPage
            students={students}
            searchQuery={searchQuery}
            onAddStudent={handleAddStudent}
            onUpdateAccessibility={handleUpdateAccessibility}
          />
        );
      case 'categories':
        return <CategoriesPage token={authToken} searchQuery={searchQuery} />;
      case 'subcategories':
        return <SubcategoriesPage token={authToken} searchQuery={searchQuery} />;
      case 'gameQuestions':
        return <GameQuestionsPage token={authToken} searchQuery={searchQuery} />;
      case 'modules':
        return (
          <ModulesPage
            modules={modules}
            searchQuery={searchQuery}
            onToggleModule={handleToggleModule}
            onAddModule={handleAddModule}
          />
        );
      case 'analytics':
        return <AnalyticsPage students={students} modules={modules} />;
      case 'rewards':
        return (
          <RewardsPage
            rewards={rewards}
            subscriptions={subscriptions}
            transactions={transactions}
            modules={modules}
            onToggleReward={handleToggleReward}
            onAddReward={handleAddReward}
            onAddSubscription={handleAddSubscription}
            onToggleSubscription={handleToggleSubscription}
          />
        );
      case 'notifications':
        return (
          <NotificationsPage
            notifications={notifications}
            onSendNotification={handleSendNotification}
          />
        );
      case 'privacy':
        return <PrivacyPolicyPage token={authToken} />;
      case 'settings':
        return <SettingsPage modules={modules} token={authToken} />;
      case 'dashboard':
      default:
        return (
          <DashboardPage
            users={users}
            students={students}
            modules={modules}
            onNavigate={setActivePage}
          />
        );
    }
  };

  return (
    <div className="app-shell" dir={adminLang === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar
        activePage={activePage}
        adminLang={adminLang}
        onNavigate={(page) => {
          setActivePage(page);
          setSearchQuery('');
        }}
        onLogout={() => {
          clearStoredToken();
          setAuthToken(null);
          setAdminUser(null);
          setProfileOpen(false);
        }}
      />
      <div className="main-area">
        <Topbar
          activePage={activePage}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          adminUser={adminUser}
          adminLang={adminLang}
          onOpenProfile={() => setProfileOpen(true)}
        />
        <main className="page-content">{renderPage()}</main>
      </div>
      {profileOpen && (
        <AdminProfileModal
          token={authToken}
          adminUser={adminUser}
          onUpdated={(updated) => setAdminUser(updated)}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </div>
  );
}

