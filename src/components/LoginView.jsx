import { useState } from 'react';
import { Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginView({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [email, setEmail] = useState('admin@kidilife.app');
  const [password, setPassword] = useState('kidilife2026');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'reset') {
      setResetSent(true);
      return;
    }
    onLogin({
      name: 'Admin User',
      email: email || 'admin@kidilife.app',
    });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0c1c36 0%, #001f4d 55%, #1d3a58 100%)',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative Figma-inspired ambient blobs */}
      <div
        style={{
          position: 'absolute',
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: 'rgba(76, 188, 166, 0.16)',
          filter: 'blur(60px)',
          top: -80,
          right: -60,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(109, 97, 242, 0.18)',
          filter: 'blur(60px)',
          bottom: -80,
          left: -60,
          pointerEvents: 'none',
        }}
      />

      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 440,
          padding: '36px 32px',
          borderRadius: '24px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <img src="/logo.png" alt="Kidi-Life Logo" className="brand-logo" />
          <div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 800,
                color: 'var(--color-navy-950)',
              }}
            >
              Kidi-Life Admin
            </h1>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
              ASD &amp; NDD Learning Management Portal
            </p>
          </div>
        </div>

        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
          {mode === 'login' ? 'Welcome back!' : 'Password Reset'}
        </h2>
        <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)', marginBottom: 22 }}>
          {mode === 'login'
            ? 'Sign in to manage parents, educators, students, and learning modules.'
            : 'Enter your admin email to receive a password reset link.'}
        </p>

        {resetSent && mode === 'reset' ? (
          <div
            style={{
              background: 'var(--color-emerald-50)',
              border: '1px solid #a7f3d0',
              color: 'var(--color-teal-700)',
              padding: '14px 16px',
              borderRadius: '12px',
              fontSize: 13.5,
              marginBottom: 18,
            }}
          >
            Reset instructions sent to <strong>{email}</strong>.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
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
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: 38 }}
                placeholder="admin@kidilife.app"
              />
            </div>
          </div>

          {mode === 'login' && (
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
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
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: 38 }}
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-teal" style={{ width: '100%', padding: '12px' }}>
            <span>{mode === 'login' ? 'Sign In to Admin Panel' : 'Send Reset Link'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'reset' : 'login');
              setResetSent(false);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-purple-500)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {mode === 'login' ? 'Forgot Password?' : 'Back to Login'}
          </button>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--color-text-muted)' }}>
            <Sparkles size={14} color="#4cbca6" />
            Smart AI Learning
          </span>
        </div>
      </div>
    </div>
  );
}

