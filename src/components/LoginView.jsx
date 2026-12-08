import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Check, ArrowLeft } from 'lucide-react';
import { loginAdmin, saveStoredToken } from '../api/adminAuth';

export default function LoginView({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'reset') {
      setResetSent(true);
      return;
    }

    setLoading(true);
    try {
      const data = await loginAdmin({
        email: email.trim(),
        password,
      });
      saveStoredToken(data.access_token, rememberMe);
      onLogin({
        token: data.access_token,
        admin: data.admin,
      });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f6f8fc',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Figma-inspired soft pastel corner glows */}
      <div
        style={{
          position: 'absolute',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'rgba(76, 188, 166, 0.22)',
          filter: 'blur(90px)',
          top: -110,
          right: -90,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 320,
          height: 320,
          borderRadius: '50%',
          background: 'rgba(109, 97, 242, 0.18)',
          filter: 'blur(90px)',
          top: '35%',
          left: -120,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 340,
          height: 340,
          borderRadius: '50%',
          background: 'rgba(224, 59, 101, 0.14)',
          filter: 'blur(90px)',
          bottom: -110,
          right: '15%',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          maxWidth: 430,
          background: '#ffffff',
          borderRadius: '32px',
          padding: '40px 32px',
          boxShadow: '0 20px 50px rgba(12, 28, 54, 0.08)',
          border: '1px solid rgba(217, 216, 227, 0.6)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <img
            src="/logo.png"
            alt="Kidi-Life Logo"
            style={{
              width: 52,
              height: 52,
              objectFit: 'contain',
              borderRadius: '14px',
              background: '#ffffff',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.06)',
              padding: 4,
            }}
          />
          <div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 20,
                fontWeight: 800,
                color: '#0c1c36',
                lineHeight: 1.2,
              }}
            >
              Kidi-Life
            </div>
            <div style={{ fontSize: 12.5, color: '#6b7280', fontWeight: 500 }}>
              Admin Management Console
            </div>
          </div>
        </div>

        {mode === 'reset' && (
          <div style={{ marginBottom: 24 }}>
            <h1
              style={{
                fontFamily: 'var(--font-primary)',
                fontSize: 24,
                fontWeight: 700,
                color: '#000000',
                marginBottom: 6,
              }}
            >
              Password Reset
            </h1>
            <p style={{ fontSize: 14, color: '#6b7280', fontWeight: 400 }}>
              Enter your admin email to receive a reset link.
            </p>
          </div>
        )}

        {error && mode === 'login' && (
          <div
            style={{
              background: '#fdf2f8',
              border: '1px solid #fbcfe8',
              color: '#e03b65',
              padding: '12px 14px',
              borderRadius: '15px',
              fontSize: 13,
              marginBottom: 18,
            }}
          >
            {error}
          </div>
        )}

        {resetSent && mode === 'reset' && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#13565f',
              padding: '12px 14px',
              borderRadius: '15px',
              fontSize: 13,
              marginBottom: 18,
            }}
          >
            Reset instructions sent to <strong>{email}</strong>.
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Email Field - Figma Elevated Style */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 600,
                color: '#000000',
                marginBottom: 8,
                paddingLeft: 4,
              }}
            >
              Email
            </label>
            <div
              style={{
                position: 'relative',
                background: '#ffffff',
                borderRadius: '15px',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
                border: '1px solid #eef1f6',
              }}
            >
              <Mail
                size={18}
                color="#ada4a5"
                style={{
                  position: 'absolute',
                  left: 18,
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  padding: '16px 16px 16px 46px',
                  fontSize: 14,
                  color: '#09090b',
                  borderRadius: '15px',
                }}
              />
            </div>
          </div>

          {/* Password Field - Figma Elevated Style with Eye Toggle */}
          {mode === 'login' && (
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#000000',
                  marginBottom: 8,
                  paddingLeft: 4,
                }}
              >
                Password
              </label>
              <div
                style={{
                  position: 'relative',
                  background: '#ffffff',
                  borderRadius: '15px',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.05)',
                  border: '1px solid #eef1f6',
                }}
              >
                <Lock
                  size={18}
                  color="#ada4a5"
                  style={{
                    position: 'absolute',
                    left: 18,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    padding: '16px 46px 16px 46px',
                    fontSize: 14,
                    color: '#09090b',
                    borderRadius: '15px',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#ada4a5',
                    display: 'grid',
                    placeItems: 'center',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {/* Forgot password? (#E03B65) & Remember me */}
          {mode === 'login' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 4px',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('reset');
                  setResetSent(false);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#e03b65',
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#000000',
                }}
              >
                <span>Remember me</span>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe(!rememberMe)}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid #e03b65',
                    background: rememberMe ? '#e03b65' : '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {rememberMe && <Check size={12} color="#ffffff" strokeWidth={3} />}
                </button>
              </label>
            </div>
          )}

          {/* Primary Figma Button (#000000, rounded 20px, height 56px) */}
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 8,
              height: 56,
              width: '100%',
              background: '#000000',
              color: '#ffffff',
              border: 'none',
              borderRadius: '20px',
              fontSize: 16,
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              boxShadow: '0 6px 18px rgba(0, 0, 0, 0.14)',
              transition: 'transform 0.12s ease, opacity 0.15s ease',
            }}
          >
            {mode === 'login' ? (loading ? 'Signing in...' : 'Login') : 'Send Reset Link'}
          </button>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setResetSent(false);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b7280',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 4,
              }}
            >
              <ArrowLeft size={15} />
              <span>Back to Login</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
