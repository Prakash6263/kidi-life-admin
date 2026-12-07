import { Download } from 'lucide-react';
import { WEEKLY_ENGAGEMENT } from '../data/mockData';

function csvCell(value) {
  const str = String(value ?? '');
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export default function AnalyticsPage({ students, modules }) {
  const handleExport = () => {
    const rows = [
      ['Kidi-Life Analytics Report', `Generated: ${new Date().toLocaleString()}`],
      [],
      ['Module Completion Breakdown'],
      ['Module', 'Category', 'Levels', 'Completion Rate (%)', 'Status'],
      ...modules.map((m) => [
        m.title,
        m.category,
        m.levels,
        m.completionRate,
        m.enabled ? 'Active' : 'Paused',
      ]),
      [],
      ['Student Progress'],
      ['Name', 'Age', 'Guardian', 'Educator', 'Focus Area', 'Progress (%)', 'Stars'],
      ...students.map((s) => [
        s.name,
        s.age,
        s.guardian,
        s.educator,
        s.focusArea,
        s.progress,
        s.stars,
      ]),
      [],
      ['Weekly Engagement'],
      ['Day', 'Parent Sessions', 'Educator Sessions'],
      ...WEEKLY_ENGAGEMENT.map((w) => [w.day, w.parentSessions, w.educatorSessions]),
    ];

    const csvContent = '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kidi-life-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="card"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 700 }}>Educator &amp; Learning Reports</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Exportable Excel (CSV) summary of module completion, student progress, and weekly sessions.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleExport}>
          <Download size={16} />
          <span>Export Excel Report</span>
        </button>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Module Completion Breakdown</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Module</th>
                <th>Category</th>
                <th>Levels</th>
                <th>Completion Rate</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600 }}>{m.title}</td>
                  <td>{m.category}</td>
                  <td>{m.levels}</td>
                  <td style={{ width: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1, height: 8, background: '#eef1f6', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{ width: `${m.completionRate}%`, height: '100%', background: m.accent }} />
                      </div>
                      <span style={{ fontSize: 12.5, fontWeight: 600 }}>{m.completionRate}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${m.enabled ? 'badge-teal' : 'badge-neutral'}`}>
                      {m.enabled ? 'Active' : 'Paused'}
                    </span>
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
