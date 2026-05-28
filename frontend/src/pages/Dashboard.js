import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStats, getBooks } from '../api/services';
import { useAuth } from '../context/AuthContext';

// Colored stat icons matching the design
function StatIcon({ type }) {
  const icons = {
    books:   { bg: '#e8eeff', el: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1a3fa3" strokeWidth="2" strokeLinecap="round"><path d="M4 2h7a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1zM13 2h7a1 1 0 011 1v16a1 1 0 01-1 1h-7a1 1 0 01-1-1V3a1 1 0 011-1z"/></svg> },
    titles:  { bg: '#e8eeff', el: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#1a3fa3" strokeWidth="2" strokeLinecap="round"><path d="M2 6h20M2 10h10M2 14h7M8 4v16M16 4v16"/><rect x="8" y="4" width="8" height="16" rx="1" fill="#1a3fa3" opacity="0.15" stroke="#1a3fa3" strokeWidth="2"/></svg> },
    members: { bg: '#e8fff4', el: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0d8a4e" strokeWidth="2" strokeLinecap="round"><circle cx="9" cy="7" r="4"/><path d="M2 21v-1a7 7 0 0114 0v1"/><circle cx="19" cy="8" r="3"/><path d="M19 13c2.5 0 4 1.5 4 4v1"/></svg> },
    loans:   { bg: '#f0eeff', el: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round"><path d="M2 12h20M15 6l6 6-6 6"/><path d="M9 6l-6 6 6 6"/></svg> },
    overdue: { bg: '#fff0f0', el: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#cc1414" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/><path d="M8 2l2 2M16 2l-2 2"/></svg> },
  };
  const { bg, el } = icons[type];
  return (
    <div style={{ width: 50, height: 50, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {el}
    </div>
  );
}

function StatCard({ label, value, sub, borderColor, iconType, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: '#ffffff', borderRadius: 14, padding: '18px 20px',
      border: '1px solid #e8edf5', cursor: onClick ? 'pointer' : 'default',
      borderBottom: `3px solid ${borderColor}`,
      boxShadow: '0 1px 6px rgba(26,63,163,0.07)',
      transition: 'transform 0.15s, box-shadow 0.15s',
    }}
      onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(26,63,163,0.13)'; }}}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 1px 6px rgba(26,63,163,0.07)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: '#6a7aaa', textTransform: 'uppercase', letterSpacing: 1.2, fontWeight: 600 }}>{label}</div>
        <StatIcon type={iconType} />
      </div>
      <div style={{ fontSize: 34, fontWeight: 800, color: '#0d1b3e', lineHeight: 1, marginBottom: 6 }}>{value ?? '—'}</div>
      {sub && <div style={{ fontSize: 12, color: '#6a7aaa' }}>{sub}</div>}
    </div>
  );
}

// Alternating genre bar colors
const GENRE_COLORS = ['#cc1414', '#1a3fa3', '#cc1414', '#1a3fa3', '#cc1414', '#1a3fa3', '#cc1414'];

// Live clock
function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6a7aaa', fontSize: 13 }}>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#6a7aaa" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="8" cy="8" r="6"/><path d="M8 5v3l2 2"/>
      </svg>
      {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin  = user?.role === 'admin';
  const navigate = useNavigate();
  const [stats, setStats]   = useState(null);
  const [books, setBooks]   = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    Promise.all([getStats(), getBooks()])
      .then(([s, b]) => { setStats(s.data.data); setBooks(b.data.data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);

  const genres     = books.reduce((acc, b) => { acc[b.genre] = (acc[b.genre] || 0) + 1; return acc; }, {});
  const sortedGenres = Object.entries(genres).sort((a, b) => b[1] - a[1]);
  const maxGenre   = sortedGenres[0]?.[1] || 1;
  const utilizationPct = stats?.totalBooks > 0 ? Math.round(((stats.totalBooks - stats.availableBooks) / stats.totalBooks) * 100) : 0;

  if (loading) return <div className="spinner" />;

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1400, fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0d1b3e', marginBottom: 6 }}>
            {user?.name?.split(' ')[0]}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6a7aaa', fontSize: 13 }}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#6a7aaa" strokeWidth="1.8" strokeLinecap="round">
                <rect x="2" y="2" width="12" height="12" rx="2"/><path d="M5 1v2M11 1v2M2 6h12"/>
              </svg>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <span style={{ color: '#d0d8f0' }}>•</span>
            <LiveClock />
          </div>
        </div>
        <button onClick={load} style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '9px 18px', borderRadius: 10, border: '1.5px solid #d0d8f0',
          background: '#ffffff', color: '#3a4a7a', fontSize: 13, fontWeight: 500, cursor: 'pointer',
          boxShadow: '0 1px 4px rgba(26,63,163,0.08)',
        }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M14 8A6 6 0 102 8"/>
            <path d="M14 3v5h-5"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* ── Overdue alert ── */}
      {stats?.overdueLoans > 0 && (
        <div onClick={() => navigate('/loans')} style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px',
          background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: 10,
          marginBottom: 24, cursor: 'pointer', fontSize: 13, color: '#9a0f0f',
        }}>
          <span style={{ fontSize: 16 }}>⚠️</span>
          <strong>{stats.overdueLoans} overdue loan{stats.overdueLoans > 1 ? 's' : ''}</strong>
          <span style={{ color: '#cc5555' }}>— click to view and process returns</span>
        </div>
      )}

      {/* ── Stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Books"  value={stats?.totalBooks}  sub={`${stats?.availableBooks} available · ${utilizationPct}% used`} borderColor="#1a3fa3" iconType="books"   onClick={() => navigate('/books')} />
        <StatCard label="Book Titles"  value={stats?.totalTitles} sub="unique titles in catalog"                                        borderColor="#1a3fa3" iconType="titles"  />
        <StatCard label="Members"      value={stats?.totalMembers} sub={`${stats?.activeMembers ?? 0} active`}                          borderColor="#0d8a4e" iconType="members" onClick={() => isAdmin && navigate('/members')} />
        <StatCard label="Active Loans" value={stats?.activeLoans} sub="currently borrowed"                                              borderColor="#7c3aed" iconType="loans"   onClick={() => navigate('/loans')} />
        <StatCard label="Overdue"      value={stats?.overdueLoans} sub={stats?.overdueLoans > 0 ? 'needs attention!' : 'all clear ✓'}  borderColor={stats?.overdueLoans > 0 ? '#cc1414' : '#0d8a4e'} iconType="overdue" onClick={() => navigate('/loans')} />
      </div>

      {/* ── Two column: Loans + Genre ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Recent Active Loans */}
        <div style={{ background: '#ffffff', borderRadius: 14, padding: '20px 22px', border: '1px solid #e8edf5', boxShadow: '0 1px 6px rgba(26,63,163,0.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="#1a3fa3"><rect x="2" y="3" width="6" height="12" rx="1"/><rect x="10" y="3" width="6" height="12" rx="1"/></svg>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0d1b3e', textTransform: 'uppercase', letterSpacing: 1 }}>
                {isAdmin ? 'Recent Active Loans' : 'My Active Borrows'}
              </span>
            </div>
            <button onClick={() => navigate('/loans')} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 8, border: '1.5px solid #d0d8f0', background: '#ffffff', color: '#3a4a7a', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
              View All →
            </button>
          </div>

          {!stats?.recentLoans?.length ? (
            <div style={{ textAlign: 'center', padding: '30px 0' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eef2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', position: 'relative' }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#93aad4" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M4 2h7a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V3a1 1 0 011-1zM13 2h7a1 1 0 011 1v16a1 1 0 01-1 1h-7a1 1 0 01-1-1V3a1 1 0 011-1z"/>
                </svg>
                <div style={{ position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: '50%', background: '#93aad4', opacity: 0.5 }} />
                <div style={{ position: 'absolute', bottom: -4, left: 2, width: 6, height: 6, borderRadius: '50%', background: '#93aad4', opacity: 0.3 }} />
              </div>
              <div style={{ fontSize: 13, color: '#6a7aaa' }}>No active loans 🎉</div>
            </div>
          ) : stats.recentLoans.map(l => (
            <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f3fa' }}>
              <div>
                <div style={{ fontSize: 13, color: '#0d1b3e', fontWeight: 600 }}>{l.bookTitle || l.bookId?.title}</div>
                <div style={{ fontSize: 11, color: '#6a7aaa' }}>{l.memberName || l.memberId?.name || l.userId?.name} · Due {new Date(l.dueDate).toLocaleDateString()}</div>
              </div>
              <span className={`badge badge-${l.status === 'overdue' ? 'red' : 'blue'}`}>{l.status}</span>
            </div>
          ))}
        </div>

        {/* Genre Distribution */}
        <div style={{ background: '#ffffff', borderRadius: 14, padding: '20px 22px', border: '1px solid #e8edf5', boxShadow: '0 1px 6px rgba(26,63,163,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 9 L9 1 A8 8 0 0 1 16 6 Z" fill="#cc1414"/>
              <path d="M9 9 L16 6 A8 8 0 0 1 9 17 Z" fill="#1a3fa3"/>
              <path d="M9 9 L9 17 A8 8 0 0 1 1 9 Z" fill="#cc1414" opacity="0.6"/>
              <path d="M9 9 L1 9 A8 8 0 0 1 9 1 Z" fill="#1a3fa3" opacity="0.6"/>
            </svg>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#0d1b3e', textTransform: 'uppercase', letterSpacing: 1 }}>Genre Distribution</span>
          </div>
          {sortedGenres.length === 0 ? (
            <div style={{ fontSize: 13, color: '#6a7aaa', textAlign: 'center', padding: '20px 0' }}>No books yet.</div>
          ) : sortedGenres.map(([genre, count], i) => (
            <div key={genre} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#3a4a7a', marginBottom: 5, fontWeight: 500 }}>
                <span>{genre}</span>
                <span style={{ fontWeight: 700, color: '#0d1b3e' }}>{count}</span>
              </div>
              <div style={{ height: 6, background: '#f0f3fa', borderRadius: 10, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  background: GENRE_COLORS[i % GENRE_COLORS.length],
                  borderRadius: 10,
                  width: `${(count / maxGenre) * 100}%`,
                  transition: 'width 0.6s ease',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div style={{ background: '#ffffff', borderRadius: 14, padding: '20px 22px', border: '1px solid #e8edf5', boxShadow: '0 1px 6px rgba(26,63,163,0.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
          <span style={{ fontSize: 18, color: '#e6a800' }}>⚡</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#0d1b3e', textTransform: 'uppercase', letterSpacing: 1 }}>Quick Actions</span>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>

          {isAdmin && (
            <button onClick={() => navigate('/books')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, border: 'none', background: '#cc1414', color: '#ffffff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M8 2v12M2 8h12"/></svg>
              Add Book
            </button>
          )}

          {isAdmin && (
            <button onClick={() => navigate('/members')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, border: '1.5px solid #d0d8f0', background: '#ffffff', color: '#3a4a7a', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="8" cy="5" r="3"/><path d="M1 14c0-3 3-5 7-5s7 2 7 5"/></svg>
              Register Member
            </button>
          )}

          <button onClick={() => navigate('/loans')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, border: '1.5px solid #d0d8f0', background: '#ffffff', color: '#3a4a7a', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 8h12M9 4l4 4-4 4"/></svg>
            View All Loans
          </button>

          <button onClick={() => navigate('/loans')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 10, border: '1.5px solid #d0d8f0', background: '#ffffff', color: '#3a4a7a', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 2h4a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zM9 2h4a1 1 0 011 1v10a1 1 0 01-1 1H9a1 1 0 01-1-1V3a1 1 0 011-1z"/></svg>
            Issue Book
          </button>

        </div>
      </div>
    </div>
  );
}
