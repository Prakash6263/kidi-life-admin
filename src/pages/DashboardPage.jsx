import { Users, GraduationCap, Gamepad2, TrendingUp, ArrowUpRight } from 'lucide-react';

export default function DashboardPage({ users = [], students = [], modules = [], weeklyEngagement = [], onNavigate }) {
  const activeGames = modules.filter((m) => m.enabled).length;
  const avgProgress = students.length
    ? Math.round(students.reduce((acc, s) => acc + s.progress, 0) / students.length)
    : 0;

  const stats = [
    {
      label: 'Parents & Educators',
      value: users.length,
      trend: '+12% this month',
      icon: Users,
      bg: '#ecfdf5',
      color: '#13565f',
    },
    {
      label: 'Active Children',
      value: students.length,
      trend: 'ASD & NDD profiles',
      icon: GraduationCap,
      bg: '#f3f1fe',
      color: '#6d61f2',
    },
    {
      label: 'Enabled Games',
      value: `${activeGames} / ${modules.length}`,
      trend: 'Live on APK',
      icon: Gamepad2,
      bg: '#fdf2f8',
      color: '#e03b65',
    },
    {
      label: 'Avg. Learning Progress',
      value: `${avgProgress}%`,
      trend: '+5.4% vs last week',
      icon: TrendingUp,
      bg: '#e8f8ee',
      color: '#00a63e',
    },
  ];

  const maxSession = Math.max(
    1,
    ...weeklyEngagement.map((d) => Math.max(d.parentSessions, d.educatorSessions))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="stat-card">
              <div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 28,
                    fontWeight: 800,
                    marginTop: 6,
                    color: 'var(--color-navy-950)',
                  }}
                >
                  {item.value}
                </div>
                <div style={{ fontSize: 12, color: item.color, fontWeight: 600, marginTop: 4 }}>
                  {item.trend}
                </div>
              </div>
              <div className="stat-icon" style={{ background: item.bg, color: item.color }}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Weekly Engagement</h2>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                Parent vs. Educator sessions across the Kidi-Life app
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#4cbca6' }} />
                Parents
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#6d61f2' }} />
                Educators
              </span>
            </div>
          </div>

          {weeklyEngagement.length === 0 ? (
            <div style={{ padding: '48px 0', textAlign: 'center', fontSize: 13.5, color: 'var(--color-text-secondary)' }}>
              No engagement data yet. Connect analytics API to populate weekly sessions.
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 12,
                height: 190,
                paddingTop: 12,
              }}
            >
              {weeklyEngagement.map((d) => (
                <div
                  key={d.day}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: '145px' }}>
                    <div
                      title={`Parents: ${d.parentSessions}`}
                      style={{
                        width: 14,
                        height: `${(d.parentSessions / maxSession) * 100}%`,
                        background: '#4cbca6',
                        borderRadius: '6px 6px 0 0',
                      }}
                    />
                    <div
                      title={`Educators: ${d.educatorSessions}`}
                      style={{
                        width: 14,
                        height: `${(d.educatorSessions / maxSession) * 100}%`,
                        background: '#6d61f2',
                        borderRadius: '6px 6px 0 0',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    {d.day}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>Top Learning Modules</h2>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginBottom: 16 }}>
              Completion rates from the APK learning flow
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {modules.slice(0, 4).map((mod) => (
                <div key={mod.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600 }}>{mod.title}</span>
                    <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                      {mod.completionRate}%
                    </span>
                  </div>
                  <div style={{ height: 8, background: '#eef1f6', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${mod.completionRate}%`,
                        height: '100%',
                        background: mod.accent,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNavigate('modules')}
            style={{ marginTop: 18, width: '100%' }}
          >
            <span>Manage All Modules</span>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

