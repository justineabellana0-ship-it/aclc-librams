import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStats } from '../api/services';

export default function Layout() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [overdueCount, setOverdueCount] = useState(0);
  const isAdmin = user?.role === 'admin';

  const NAV = [
    { to: '/',        label: 'Dashboard', icon: DashIcon,    end: true },
    { to: '/books',   label: 'Books',     icon: BooksIcon },
    ...(isAdmin ? [{ to: '/members', label: 'Members', icon: MembersIcon }] : []),
    { to: '/loans',   label: 'Loans',     icon: LoansIcon,   badge: true },
  ];

  useEffect(() => {
    const fetchStats = () => getStats().then(r => setOverdueCount(r.data.data.overdueLoans || 0)).catch(() => {});
    fetchStats();
    const t = setInterval(fetchStats, 60000);
    return () => clearInterval(t);
  }, []);

  const handleLogout = () => { logoutUser(); navigate('/login'); };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f5f7ff', fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: collapsed ? 70 : 240,
        background: '#ffffff',
        borderRight: '1px solid #e8edf5',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.25s ease',
        flexShrink: 0,
        boxShadow: '2px 0 12px rgba(26,63,163,0.07)',
      }}>

        {/* Logo */}
        <div style={{
          padding: collapsed ? '14px 0' : '14px 16px',
          borderBottom: '1px solid #e8edf5',
          display: 'flex', alignItems: 'center', gap: 10,
          justifyContent: collapsed ? 'center' : 'flex-start',
          overflow: 'hidden', minHeight: 70,
        }}>
          {/* Real ACLC Logo */}
          <img
            src="/aclc_logo.png"
            alt="ACLC Logo"
            style={{
              width: 46, height: 46,
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
              border: '2px solid #d0d8f0',
              boxShadow: '0 2px 8px rgba(26,63,163,0.15)',
            }}
          />
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: '#0d1b3e', letterSpacing: 0.3 }}>
                <span style={{ color: '#1a3fa3' }}>ACLC</span>
                <span style={{ color: '#cc1414', margin: '0 4px' }}>•</span>
              </div>
              <div style={{ fontSize: 9.5, color: '#6a7aaa', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600, marginTop: 1 }}>Library System</div>
            </div>
          )}
        </div>

        {/* Role badge */}
        {!collapsed && (
          <div style={{ padding: '10px 18px', borderBottom: '1px solid #f0f3fa' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: isAdmin ? '#fff0f0' : '#eef2ff',
              color: isAdmin ? '#cc1414' : '#1a3fa3',
              border: `1px solid ${isAdmin ? '#ffd0d0' : '#c8d8ff'}`,
              borderRadius: 20, padding: '3px 12px', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.5,
            }}>
              <span style={{ fontSize: 10 }}>{isAdmin ? '⚙' : '◎'}</span>
              {isAdmin ? 'ADMIN' : 'USER'}
            </span>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ flex: 1, padding: '14px 10px', overflowY: 'auto' }}>
          {NAV.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '12px 0' : '11px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius: 10, textDecoration: 'none',
              background: isActive ? '#1a3fa3' : 'transparent',
              color: isActive ? '#ffffff' : '#6a7aaa',
              fontSize: 14, fontWeight: isActive ? 600 : 400,
              marginBottom: 4, transition: 'all .15s',
            })}>
              <span style={{ flexShrink: 0 }}><Icon /></span>
              {!collapsed && <span style={{ flex: 1 }}>{label}</span>}
              {!collapsed && badge && overdueCount > 0 && (
                <span style={{ background: '#cc1414', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 10, fontWeight: 700 }}>{overdueCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: user + collapse + logout */}
        <div style={{ borderTop: '1px solid #e8edf5', padding: '10px 10px 14px' }}>
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 4, borderRadius: 10, background: '#f5f7ff', border: '1px solid #e8edf5' }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1a3fa3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: 13, color: '#0d1b3e', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: '#6a7aaa', textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          )}
          <button onClick={() => setCollapsed(c => !c)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10, padding: '9px 12px', borderRadius: 8, background: 'none', border: 'none', color: '#6a7aaa', fontSize: 13, cursor: 'pointer', marginBottom: 2, transition: 'color .15s' }}>
            <CollapseIcon flipped={collapsed} />{!collapsed && <span>Collapse</span>}
          </button>
          <button onClick={handleLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10, padding: '9px 12px', borderRadius: 8, background: 'none', border: 'none', color: '#6a7aaa', fontSize: 13, cursor: 'pointer', transition: 'color .15s' }}>
            <LogoutIcon />{!collapsed && <span>Log out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main style={{ flex: 1, overflowY: 'auto', background: '#f5f7ff' }}>
        <Outlet />
      </main>
    </div>
  );
}

// SVG Icon components
function DashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
      <rect x="1" y="1" width="7" height="7" rx="1.5"/>
      <rect x="10" y="1" width="7" height="7" rx="1.5"/>
      <rect x="1" y="10" width="7" height="7" rx="1.5"/>
      <rect x="10" y="10" width="7" height="7" rx="1.5"/>
    </svg>
  );
}
function BooksIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M3 2h4a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zM11 2h4a1 1 0 011 1v12a1 1 0 01-1 1h-4a1 1 0 01-1-1V3a1 1 0 011-1z"/>
    </svg>
  );
}
function MembersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="9" cy="6" r="3"/>
      <path d="M2 16c0-3.314 3.134-6 7-6s7 2.686 7 6"/>
    </svg>
  );
}
function LoansIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M3 9h12M11 5l4 4-4 4"/>
    </svg>
  );
}
function CollapseIcon({ flipped }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" style={{ transform: flipped ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }}>
      <path d="M10 12l-4-4 4-4"/>
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l4-3-4-3M14 8H6"/>
    </svg>
  );
}
