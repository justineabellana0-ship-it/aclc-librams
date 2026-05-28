import React, { useEffect, useState, useCallback } from 'react';
import { getLoans, returnLoan, issueLoan, getBooks, getMembers } from '../api/services';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Confirm from '../components/Confirm';

export default function Loans() {
  const toast    = useToast();
  const { user } = useAuth();
  const isAdmin  = user?.role === 'admin';

  const [loans, setLoans]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch]       = useState('');
  const [returning, setReturning] = useState(null);
  const [sortBy, setSortBy]       = useState('borrowDate');
  const [sortDir, setSortDir]     = useState('desc');
  const [confirmReturn, setConfirmReturn] = useState(null);

  // Admin issue modal
  const [showIssue, setShowIssue]   = useState(false);
  const [issueBooks, setIssueBooks] = useState([]);
  const [issueMembers, setIssueMembers] = useState([]);
  const [issueForm, setIssueForm]   = useState({ bookId: '', memberId: '' });
  const [issueError, setIssueError] = useState('');
  const [issuing, setIssuing]       = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    getLoans({ status: statusFilter }).then(r => setLoans(r.data.data)).finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openIssueModal = async () => {
    setIssueForm({ bookId: '', memberId: '' });
    setIssueError('');
    setShowIssue(true);
    const [b, m] = await Promise.all([getBooks(), getMembers()]);
    setIssueBooks(b.data.data.filter(bk => bk.available > 0));
    setIssueMembers(m.data.data.filter(mb => mb.status === 'active'));
  };

  const handleIssue = async () => {
    if (!issueForm.bookId || !issueForm.memberId) { setIssueError('Please select both a book and a member'); return; }
    setIssuing(true); setIssueError('');
    try {
      await issueLoan({ bookId: issueForm.bookId, memberId: issueForm.memberId });
      const book = issueBooks.find(b => b._id === issueForm.bookId);
      const member = issueMembers.find(m => m._id === issueForm.memberId);
      toast(`"${book?.title}" issued to ${member?.name}!`, 'success');
      setShowIssue(false);
      load();
    } catch (err) {
      setIssueError(err.response?.data?.message || 'Failed to issue loan');
    } finally { setIssuing(false); }
  };

  const handleReturn = async () => {
    const loan = confirmReturn;
    setConfirmReturn(null);
    setReturning(loan._id);
    try {
      const r = await returnLoan(loan._id);
      const fine = r.data.fine;
      setLoans(p => p.map(l => l._id === loan._id ? { ...l, returnDate: new Date().toISOString(), status: 'returned', fine } : l));
      if (fine > 0) toast(`Returned! Fine: ₱${fine} (${Math.ceil(fine / 10)} days overdue)`, 'error');
      else toast(`"${loan.bookTitle}" returned successfully!`, 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to return book.', 'error');
    } finally { setReturning(null); }
  };

  const daysOverdue = (dueDate) => Math.max(0, Math.floor((new Date() - new Date(dueDate)) / (1000 * 60 * 60 * 24)));

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };

  const filtered = loans
    .filter(l => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (l.bookTitle || '').toLowerCase().includes(q) || (l.memberName || '').toLowerCase().includes(q);
    })
    .sort((a, b) => {
      let va = a[sortBy], vb = b[sortBy];
      if (sortBy.includes('Date')) { va = new Date(va || 0); vb = new Date(vb || 0); }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const counts = {
    all:      loans.length,
    active:   loans.filter(l => l.status === 'active').length,
    overdue:  loans.filter(l => l.status === 'overdue').length,
    returned: loans.filter(l => l.status === 'returned').length,
  };
  const totalFines = loans.filter(l => l.fine > 0).reduce((s, l) => s + l.fine, 0);

  const SortTh = ({ col, label }) => (
    <th onClick={() => handleSort(col)} style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
      {label} {sortBy === col ? (sortDir === 'asc' ? '↑' : '↓') : <span style={{ opacity: 0.3 }}>↕</span>}
    </th>
  );

  const selectedIssueBook = issueBooks.find(b => b._id === issueForm.bookId);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{isAdmin ? 'Loan Management' : 'My Borrowed Books'}</h1>
          <p className="page-subtitle">
            {isAdmin ? `${loans.length} total loans` : `${counts.active} active · ${counts.returned} returned`}
            {counts.overdue > 0 && ` · ${counts.overdue} overdue`}
            {totalFines > 0 && ` · ₱${totalFines} in fines`}
          </p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openIssueModal}>+ Issue Book</button>}
      </div>

      {/* Overdue warning */}
      {counts.overdue > 0 && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          <span>⚠️</span>
          <strong>{counts.overdue} overdue loan{counts.overdue > 1 ? 's' : ''}</strong>
          {!isAdmin ? ' — return soon to avoid higher fines!' : ' — ₱10/day fine applies'}
        </div>
      )}

      {/* User hint */}
      {!isAdmin && loans.length === 0 && !loading && (
        <div className="alert alert-info" style={{ marginBottom: 16 }}>
          <span>ℹ</span>
          Go to <strong>Books</strong> and click <strong>"Borrow"</strong> on any available book to start borrowing!
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input className="search-bar" placeholder={isAdmin ? 'Search by book or member...' : 'Search by book title...'} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['all', 'active', 'overdue', 'returned'].map(s => (
            <button key={s} className={`filter-pill ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              <span style={{ textTransform: 'capitalize' }}>{s}</span>
              {counts[s] > 0 && <span style={{ marginLeft: 5, background: 'rgba(255,255,255,0.1)', padding: '1px 5px', borderRadius: 8, fontSize: 10 }}>{counts[s]}</span>}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="spinner" /> : filtered.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📚</div>
          <div className="empty-text">{isAdmin ? 'No loans found' : 'No borrowed books yet'}</div>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <SortTh col="bookTitle"  label="Book" />
                {isAdmin && <SortTh col="memberName" label="Borrower" />}
                <SortTh col="borrowDate" label="Borrowed" />
                <SortTh col="dueDate"    label="Due Date" />
                <th>Returned</th>
                <th>Fine</th>
                <SortTh col="status" label="Status" />
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => {
                const overdueDays = l.status === 'overdue' ? daysOverdue(l.dueDate) : 0;
                return (
                  <tr key={l._id} style={{ background: l.status === 'overdue' ? 'rgba(80,20,20,0.08)' : 'transparent' }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {l.bookId?.cover && <div style={{ width: 24, height: 32, background: l.bookId.cover, borderRadius: 3, flexShrink: 0 }} />}
                        <div style={{ color: '#0d1b3e', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160 }}>
                          {l.bookTitle || l.bookId?.title}
                        </div>
                      </div>
                    </td>
                    {isAdmin && <td>{l.memberName || l.memberId?.name || l.userId?.name}</td>}
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(l.borrowDate).toLocaleDateString()}</td>
                    <td>
                      <div style={{ color: l.status === 'overdue' ? '#e05555' : '#3a4a7a', fontWeight: l.status === 'overdue' ? 500 : 400, whiteSpace: 'nowrap' }}>
                        {new Date(l.dueDate).toLocaleDateString()}
                      </div>
                      {overdueDays > 0 && <div style={{ fontSize: 11, color: '#e05555' }}>{overdueDays}d · ₱{overdueDays * 10}</div>}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{l.returnDate ? new Date(l.returnDate).toLocaleDateString() : '—'}</td>
                    <td>{l.fine > 0 ? <span style={{ color: '#e05555', fontWeight: 500 }}>₱{l.fine}</span> : '—'}</td>
                    <td><span className={`badge badge-${l.status === 'overdue' ? 'red' : l.status === 'returned' ? 'green' : 'blue'}`}>{l.status}</span></td>
                    <td>
                      {!l.returnDate ? (
                        <button className="btn btn-success" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => setConfirmReturn(l)} disabled={returning === l._id}>
                          {returning === l._id ? '...' : 'Return'}
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: '#fdeaea' }}>✓ Done</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', borderTop: '1px solid #cc2222', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6a7aaa' }}>
            <span>Showing {filtered.length} of {loans.length}</span>
            {totalFines > 0 && <span style={{ color: '#e05555' }}>Total fines: ₱{totalFines}</span>}
          </div>
        </div>
      )}

      {/* Admin Issue Modal */}
      {isAdmin && showIssue && (
        <Modal title="Issue a Book to Member" onClose={() => setShowIssue(false)}>
          {issueError && <div className="alert alert-error">{issueError}</div>}
          <div className="form-group">
            <label className="form-label">Select Book *</label>
            <select className="form-select" value={issueForm.bookId} onChange={e => setIssueForm(p => ({ ...p, bookId: e.target.value }))}>
              <option value="">-- Choose an available book --</option>
              {issueBooks.map(b => <option key={b._id} value={b._id}>{b.title} by {b.author} ({b.available} avail)</option>)}
            </select>
          </div>
          {selectedIssueBook && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 14px', background: '#eef1fa', borderRadius: 8, marginBottom: 12 }}>
              <div style={{ width: 28, height: 40, background: selectedIssueBook.cover, borderRadius: 3, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, color: '#0d1b3e', fontWeight: 500 }}>{selectedIssueBook.title}</div>
                <div style={{ fontSize: 11, color: '#5cb87a' }}>{selectedIssueBook.available}/{selectedIssueBook.copies} copies available</div>
              </div>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Select Member *</label>
            <select className="form-select" value={issueForm.memberId} onChange={e => setIssueForm(p => ({ ...p, memberId: e.target.value }))}>
              <option value="">-- Choose a member --</option>
              {issueMembers.map(m => <option key={m._id} value={m._id}>{m.name} ({m.email})</option>)}
            </select>
          </div>
          <div style={{ padding: '10px 14px', background: '#f0f4ff', borderRadius: 8, marginBottom: 16, border: '1px solid #d0d8f0', fontSize: 12, color: '#6a7aaa', display: 'flex', gap: 8 }}>
            <span style={{ color: '#cc1414' }}>ℹ</span>
            Due in <strong style={{ color: '#cc1414' }}>14 days</strong> · Fine: ₱10/day if overdue
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 13 }} onClick={handleIssue} disabled={issuing || !issueForm.bookId || !issueForm.memberId}>
            {issuing ? 'Issuing...' : 'Confirm & Issue Book'}
          </button>
        </Modal>
      )}

      {/* Confirm Return */}
      {confirmReturn && (
        <Confirm
          title="Return Book"
          message={`Return "${confirmReturn.bookTitle}"? ${daysOverdue(confirmReturn.dueDate) > 0 ? `Fine: ₱${daysOverdue(confirmReturn.dueDate) * 10}` : 'No fine — returned on time!'}`}
          onConfirm={handleReturn}
          onCancel={() => setConfirmReturn(null)}
          danger={false}
        />
      )}
    </div>
  );
}
