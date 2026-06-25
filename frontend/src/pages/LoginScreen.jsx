import React, { useState, useEffect } from 'react';
import { BOOT_LINES } from '../utils/helpers';

export const LoginScreen = ({
  email,
  setEmail,
  password,
  setPassword,
  fullName,
  setFullName,
  roleSelection,
  setRoleSelection,
  authView,
  setAuthView,
  handleLogin,
  handleRegister,
  handleGoogleLogin,
  errorMessage,
  loading
}) => {
  const [bootIndex, setBootIndex] = useState(0);
  
  useEffect(() => {
    if (bootIndex < BOOT_LINES.length) {
      const timer = setTimeout(() => setBootIndex(prev => prev + 1), 220);
      return () => clearTimeout(timer);
    }
  }, [bootIndex]);

  return (
    <div className="auth-page">
      <div className="auth-container-left">
        <div className="auth-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
            <div className="brand-logo-container">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M12 2 21 12 12 22 3 12Z"/></svg>
            </div>
            <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>smartdesk</span>
          </div>

          {authView === 'login' ? (
            <div>
              <h2>welcome back</h2>
              <p className="auth-subtitle">internal IT desk · acme corp</p>
              
              {errorMessage && <div style={{ color: 'var(--signal-critical)', marginBottom: 12, fontSize: '0.85rem' }}>{errorMessage}</div>}

              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label>email</label>
                  <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required placeholder="aditi.sharma@acme.com" />
                </div>
                <div className="form-group">
                  <label>password</label>
                  <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, fontSize: 12 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                    <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent)' }} /> keep me signed in
                  </label>
                  <span style={{ color: 'var(--accent)', cursor: 'pointer' }}>forgot password?</span>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 12 }} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <button className="btn btn-secondary btn-google" onClick={handleGoogleLogin}>
                <svg width="14" height="14" viewBox="0 0 18 18" style={{ marginRight: 6 }}>
                  <path fill="#4285F4" d="M17.64 9.2c0-.63-.06-1.25-.16-1.84H9v3.47h4.84a4.14 4.14 0 0 1-1.8 2.71v2.26h2.91c1.7-1.57 2.69-3.87 2.69-6.6z"/>
                  <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.2l-2.91-2.26c-.8.54-1.83.86-3.05.86-2.35 0-4.34-1.58-5.05-3.71H.95v2.3A9 9 0 0 0 9 18z"/>
                  <path fill="#FBBC05" d="M3.95 10.69A5.4 5.4 0 0 1 3.63 9c0-.59.1-1.17.28-1.69V5.01H.95A9 9 0 0 0 0 9c0 1.48.36 2.89.99 4.13l2.96-2.44z"/>
                  <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35L15 2.1A9 9 0 0 0 .95 5.01l2.96 2.44C4.66 5.16 6.65 3.58 9 3.58z"/>
                </svg>
                Continue with Google
              </button>

              <div className="auth-footer">
                Don't have an account? <a href="#" onClick={() => setAuthView('register')}>Sign Up</a>
              </div>
            </div>
          ) : (
            <div>
              <h2>create account</h2>
              <p className="auth-subtitle">internal IT desk · acme corp</p>

              {errorMessage && <div style={{ color: 'var(--signal-critical)', marginBottom: 12, fontSize: '0.85rem' }}>{errorMessage}</div>}

              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label>full name</label>
                  <input type="text" className="form-control" value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="Aditi Sharma" />
                </div>
                <div className="form-group">
                  <label>email address</label>
                  <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required placeholder="aditi.sharma@acme.com" />
                </div>
                <div className="form-group">
                  <label>password</label>
                  <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required placeholder="At least 6 characters" />
                </div>

                <div className="form-group">
                  <label>role</label>
                  <select className="select-control" value={roleSelection} onChange={e => setRoleSelection(e.target.value)} style={{ width: '100%' }}>
                    <option value="ROLE_EMPLOYEE">Employee</option>
                    <option value="ROLE_AGENT">Agent</option>
                    <option value="ROLE_ADMIN">Administrator</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: 12 }} disabled={loading}>
                  {loading ? 'Creating Account...' : 'Register'}
                </button>
              </form>

              <div className="auth-footer">
                Already registered? <a href="#" onClick={() => setAuthView('login')}>Sign In</a>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="auth-container-right">
        <div className="terminal-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--signal-healthy)' }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>System Environment</span>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary)', marginLeft: 'auto' }}>Uptime 41d</span>
          </div>
          <div className="terminal-boot">
            {BOOT_LINES.slice(0, bootIndex).map((line, idx) => (
              <div key={idx}>{line}</div>
            ))}
            {bootIndex < BOOT_LINES.length && <span className="terminal-caret" />}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 14 }}>
            {[
              { label: 'avg resolution', value: '4.2h' },
              { label: 'sla rate', value: '94%' },
              { label: 'online support', value: '5 agents' }
            ].map((stat, i) => (
              <div key={i} style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', borderRadius: 8, padding: '11px 10px' }}>
                <div style={{ fontSize: 16, fontWeight: 600, fontFamily: 'var(--font-display)' }}>{stat.value}</div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)', marginTop: 2 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
