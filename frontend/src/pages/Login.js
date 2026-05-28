import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login, register } from '../api/services';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [loginForm, setLoginForm]     = useState({ email: '', password: '' });
  const [loginError, setLoginError]   = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [regForm, setRegForm]         = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [regError, setRegError]       = useState('');
  const [regSuccess, setRegSuccess]   = useState('');
  const [regLoading, setRegLoading]   = useState(false);
  const [showRegPw, setShowRegPw]     = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(''); setLoginLoading(true);
    try {
      const res = await login(loginForm);
      loginUser(res.data.token, res.data.user);
      navigate('/');
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Invalid email or password');
    } finally { setLoginLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError(''); setRegSuccess('');
    if (regForm.password !== regForm.confirmPassword) { setRegError('Passwords do not match'); return; }
    if (regForm.password.length < 6) { setRegError('Password must be at least 6 characters'); return; }
    setRegLoading(true);
    try {
      await register({ name: regForm.name, email: regForm.email, password: regForm.password });
      setRegSuccess('Account created! You can now sign in.');
      setRegForm({ name: '', email: '', password: '', confirmPassword: '' });
      setTimeout(() => { setTab('login'); setRegSuccess(''); }, 2000);
    } catch (err) {
      setRegError(err.response?.data?.message || 'Failed to create account');
    } finally { setRegLoading(false); }
  };

  const switchTab = (t) => { setTab(t); setLoginError(''); setRegError(''); setRegSuccess(''); };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f0f4ff', padding: '20px', fontFamily: "'DM Sans', sans-serif",
      position: 'relative', overflow: 'hidden',
    }}>

      {/* Background decorative shapes */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {/* Blue diagonal left */}
        <div style={{ position: 'absolute', left: -120, top: '15%', width: 340, height: '75%', background: '#1a3fa3', borderRadius: '0 40px 40px 0', opacity: 0.9, transform: 'skewY(-6deg)' }} />
        {/* Red diagonal right */}
        <div style={{ position: 'absolute', right: -120, top: '20%', width: 300, height: '65%', background: '#cc1414', borderRadius: '40px 0 0 40px', opacity: 0.9, transform: 'skewY(6deg)' }} />
        {/* Dot grid top-left */}
        <div style={{ position: 'absolute', top: 30, left: 30, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
          {Array(25).fill(0).map((_, i) => <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: '#1a3fa3', opacity: 0.25 }} />)}
        </div>
        {/* Dot grid bottom-right */}
        <div style={{ position: 'absolute', bottom: 30, right: 30, display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
          {Array(25).fill(0).map((_, i) => <div key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: '#cc1414', opacity: 0.25 }} />)}
        </div>
        {/* Curved line top-right */}
        <svg style={{ position: 'absolute', top: 0, right: 0, opacity: 0.15 }} width="300" height="300" viewBox="0 0 300 300">
          <path d="M300,0 Q200,150 300,300" stroke="#cc1414" strokeWidth="2" fill="none"/>
          <path d="M300,30 Q220,160 300,270" stroke="#1a3fa3" strokeWidth="1.5" fill="none"/>
        </svg>
      </div>

      <div style={{ width: '100%', maxWidth: 960, position: 'relative', zIndex: 1 }}>

        {/* Top logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          {/* Real ACLC Logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <img
              src="/aclc_logo.png"
              alt="ACLC Logo"
              style={{
                width: 110, height: 110,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid #d0d8f0',
                boxShadow: '0 4px 20px rgba(26,63,163,0.18)',
              }}
            />
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 28, fontWeight: 800, letterSpacing: 1 }}>
            <span style={{ color: '#1a3fa3' }}>ACLC</span>
          </div>
          <div style={{ fontSize: 11, color: '#3a4a7a', letterSpacing: 3, textTransform: 'uppercase', marginTop: 4 }}>
            Library Management System
          </div>
        </div>

        {/* Main card */}
        <div style={{
          display: 'flex', borderRadius: 20, overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(26,63,163,0.18)',
          minHeight: 520,
        }}>

          {/* LEFT PANEL — dark navy */}
          <div style={{
            width: 340, flexShrink: 0, background: '#0d1b3e',
            padding: '40px 36px', display: 'flex', flexDirection: 'column',
            position: 'relative', overflow: 'hidden',
          }}>
            {/* Background overlay pattern */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #0d1b3e 60%, #1a2d6e)', opacity: 1 }} />
            <div style={{ position: 'absolute', bottom: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(204,20,20,0.1)' }} />
            <div style={{ position: 'absolute', top: -30, left: -30, width: 150, height: 150, borderRadius: '50%', background: 'rgba(26,63,163,0.3)' }} />

            <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: '#ffffff', marginBottom: 10, lineHeight: 1.3 }}>
                Welcome Back!
              </h2>
              <div style={{ width: 40, height: 3, background: '#cc1414', borderRadius: 2, marginBottom: 16 }} />
              <p style={{ fontSize: 14, color: '#a0b4d4', lineHeight: 1.7, marginBottom: 32 }}>
                Sign in to your account to continue managing your library system.
              </p>

              {/* Book illustration */}
              <div style={{ marginBottom: 32, display: 'flex', justifyContent: 'center' }}>
                <svg width="200" height="140" viewBox="0 0 200 140">
                  {/* Stack of books */}
                  <rect x="20" y="80" width="110" height="18" rx="3" fill="#cc1414"/>
                  <rect x="14" y="62" width="120" height="20" rx="3" fill="#1a3fa3"/>
                  <rect x="24" y="44" width="100" height="20" rx="3" fill="#cc1414" opacity="0.85"/>
                  <rect x="30" y="96" width="110" height="6" rx="2" fill="#8a0f0f" opacity="0.5"/>
                  {/* Book spines */}
                  <rect x="20" y="80" width="8" height="18" rx="2" fill="#8a0f0f"/>
                  <rect x="14" y="62" width="8" height="20" rx="2" fill="#0d2d8a"/>
                  <rect x="24" y="44" width="8" height="20" rx="2" fill="#8a0f0f"/>
                  {/* Book highlight */}
                  <rect x="40" y="46" width="60" height="3" rx="1" fill="rgba(255,255,255,0.3)"/>
                  <rect x="34" y="64" width="70" height="3" rx="1" fill="rgba(255,255,255,0.3)"/>
                  {/* Plant */}
                  <rect x="148" y="95" width="12" height="20" rx="3" fill="#ffffff" opacity="0.8"/>
                  <ellipse cx="154" cy="92" rx="8" ry="6" fill="#ffffff" opacity="0.6"/>
                  <path d="M154 88 Q144 70 138 60" stroke="#cc1414" strokeWidth="2" fill="none" opacity="0.8"/>
                  <path d="M154 85 Q165 68 170 58" stroke="#1a3fa3" strokeWidth="2" fill="none" opacity="0.8"/>
                  <path d="M154 82 Q150 72 148 65" stroke="#cc1414" strokeWidth="1.5" fill="none" opacity="0.6"/>
                  <ellipse cx="138" cy="58" rx="8" ry="5" fill="#cc1414" opacity="0.7" transform="rotate(-20 138 58)"/>
                  <ellipse cx="170" cy="57" rx="8" ry="5" fill="#1a3fa3" opacity="0.7" transform="rotate(20 170 57)"/>
                </svg>
              </div>

              {/* Feature list */}
              {[
                { icon: '🛡', color: '#1a3fa3', title: 'Secure & Reliable', desc: 'Your data is safe with us' },
                { icon: '📚', color: '#cc1414', title: 'Easy Management', desc: 'Manage books, members & more' },
                { icon: '📊', color: '#1a3fa3', title: 'Smart Analytics', desc: 'Get insights for better decisions' },
              ].map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {f.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#ffffff' }}>{f.title}</div>
                    <div style={{ fontSize: 11, color: '#8090b4' }}>{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT PANEL — white */}
          <div style={{ flex: 1, background: '#ffffff', padding: '0 40px 36px' }}>

            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #eef1fa', marginBottom: 28 }}>
              {[['login', 'Sign In'], ['register', 'Create Account']].map(([t, label]) => (
                <button key={t} onClick={() => switchTab(t)} style={{
                  flex: 1, padding: '20px 16px', background: 'transparent', border: 'none',
                  borderBottom: tab === t ? '3px solid #cc1414' : '3px solid transparent',
                  color: tab === t ? '#cc1414' : '#6a7aaa',
                  fontSize: 14, fontWeight: tab === t ? 600 : 400,
                  cursor: 'pointer', transition: 'all 0.15s',
                  fontFamily: "'DM Sans', sans-serif",
                }}>{label}</button>
              ))}
            </div>

            {/* SIGN IN */}
            {tab === 'login' && (
              <>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: '#0d1b3e', marginBottom: 4 }}>Sign in to your account</h3>
                <p style={{ fontSize: 13, color: '#6a7aaa', marginBottom: 24 }}>Enter your credentials to access your account</p>
                {loginError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{loginError}</div>}
                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 14 }}>✉</span>
                      <input className="form-input" type="email" value={loginForm.email}
                        onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                        placeholder="your@email.com" required style={{ paddingLeft: 36 }} />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 8 }}>
                    <label className="form-label">Password</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 14 }}>🔒</span>
                      <input className="form-input" type={showLoginPw ? 'text' : 'password'} value={loginForm.password}
                        onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                        placeholder="••••••••" required style={{ paddingLeft: 36, paddingRight: 50 }} />
                      <button type="button" onClick={() => setShowLoginPw(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#1a3fa3', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                        {showLoginPw ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', marginBottom: 20 }}>
                    <span style={{ fontSize: 12, color: '#1a3fa3', cursor: 'pointer' }}>Forgot password?</span>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15, borderRadius: 10, fontWeight: 600, letterSpacing: 0.5 }} disabled={loginLoading}>
                    {loginLoading ? 'Signing in...' : 'Sign In →'}
                  </button>
                </form>

                <p style={{ marginTop: 16, fontSize: 13, color: '#6a7aaa', textAlign: 'center' }}>
                  Don't have an account?{' '}
                  <button onClick={() => switchTab('register')} style={{ background: 'none', border: 'none', color: '#1a3fa3', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Create one</button>
                </p>


              </>
            )}

            {/* CREATE ACCOUNT */}
            {tab === 'register' && (
              <>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: '#0d1b3e', marginBottom: 4 }}>Create your account</h3>
                <p style={{ fontSize: 13, color: '#6a7aaa', marginBottom: 20 }}>Register to access the library system</p>
                {regError   && <div className="alert alert-error">{regError}</div>}
                {regSuccess && <div className="alert alert-success">✓ {regSuccess}</div>}
                <form onSubmit={handleRegister}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" type="text" value={regForm.name} onChange={e => setRegForm({ ...regForm, name: e.target.value })} placeholder="Juan dela Cruz" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input className="form-input" type="email" value={regForm.email} onChange={e => setRegForm({ ...regForm, email: e.target.value })} placeholder="your@email.com" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password</label>
                    <div style={{ position: 'relative' }}>
                      <input className="form-input" type={showRegPw ? 'text' : 'password'} value={regForm.password} onChange={e => setRegForm({ ...regForm, password: e.target.value })} placeholder="Min. 6 characters" required style={{ paddingRight: 50 }} />
                      <button type="button" onClick={() => setShowRegPw(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#1a3fa3', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                        {showRegPw ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 14 }}>
                    <label className="form-label">Confirm Password</label>
                    <input className="form-input" type="password" value={regForm.confirmPassword} onChange={e => setRegForm({ ...regForm, confirmPassword: e.target.value })} placeholder="Re-enter your password" required />
                  </div>
                  <div style={{ padding: '10px 14px', background: '#f0f4ff', borderRadius: 8, marginBottom: 16, fontSize: 12, color: '#3a4a7a', display: 'flex', gap: 8, alignItems: 'center', border: '1px solid #d0d8f0' }}>
                    <span style={{ color: '#1a3fa3', fontSize: 14 }}>ℹ</span>
                    New accounts are registered as <strong style={{ color: '#1a3fa3', marginLeft: 4 }}>User</strong>. Contact Admin to upgrade.
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15, borderRadius: 10, fontWeight: 600 }} disabled={regLoading}>
                    {regLoading ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
                <p style={{ marginTop: 16, fontSize: 13, color: '#6a7aaa', textAlign: 'center' }}>
                  Already have an account?{' '}
                  <button onClick={() => switchTab('login')} style={{ background: 'none', border: 'none', color: '#1a3fa3', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Sign in</button>
                </p>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#3a4a7a', display: 'flex', justifyContent: 'center', gap: 8, alignItems: 'center' }}>
          <span style={{ color: '#1a3fa3', fontWeight: 600 }}>LibraMS</span>
          <span style={{ color: '#cc1414' }}>·</span>
          <span style={{ color: '#cc1414', fontWeight: 600 }}>ACLC</span>
          <span style={{ color: '#1a3fa3' }}>·</span>
          <span>MERN Stack</span>
        </div>
      </div>
    </div>
  );
}
