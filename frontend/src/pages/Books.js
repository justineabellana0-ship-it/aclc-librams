import React, { useEffect, useState, useCallback } from 'react';
import { getBooks, createBook, updateBook, deleteBook, getMembers, issueLoan, borrowBook } from '../api/services';
import Modal from '../components/Modal';
import Confirm from '../components/Confirm';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const GENRES = ['Fiction','Non-Fiction','Sci-Fi','Fantasy','Romance','Mystery','Dystopian','History','Science','Biography','Other'];
const COLORS = ['#c4a35a','#8b7355','#4a6741','#8c6b3e','#5a7a4a','#a06080','#4a6580','#b8860b','#6a4a80','#4a7a80'];
const EMPTY  = { title: '', author: '', isbn: '', genre: 'Fiction', year: '', copies: 1, description: '', cover: '#8b7355' };

export default function Books() {
  const toast    = useToast();
  const { user } = useAuth();
  const isAdmin  = user?.role === 'admin';

  const [books, setBooks]               = useState([]);
  const [members, setMembers]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [genreFilter, setGenreFilter]   = useState('All');
  const [viewMode, setViewMode]         = useState('grid');
  const [modal, setModal]               = useState(null);
  const [selected, setSelected]         = useState(null);
  const [form, setForm]                 = useState(EMPTY);
  const [loanMemberId, setLoanMemberId] = useState('');
  const [error, setError]               = useState('');
  const [saving, setSaving]             = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [borrowingId, setBorrowingId]   = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getBooks({ search, genre: genreFilter }).then(r => setBooks(r.data.data)).finally(() => setLoading(false));
  }, [search, genreFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (isAdmin) getMembers().then(r => setMembers(r.data.data)); }, [isAdmin]);

  const openAdd   = () => { setForm(EMPTY); setError(''); setModal('add'); };
  const openEdit  = (b) => { setSelected(b); setForm({ title: b.title, author: b.author, isbn: b.isbn || '', genre: b.genre, year: b.year || '', copies: b.copies, description: b.description || '', cover: b.cover || '#8b7355' }); setError(''); setModal('edit'); };
  const openIssue = (b) => { setSelected(b); setLoanMemberId(''); setError(''); setModal('issue'); };
  const openView  = (b) => { setSelected(b); setModal('view'); };
  const closeModal = () => { setModal(null); setSelected(null); setError(''); };

  // User borrows a book for themselves
  const handleBorrow = async (book) => {
    setBorrowingId(book._id);
    try {
      await borrowBook(book._id);
      setBooks(p => p.map(b => b._id === book._id ? { ...b, available: b.available - 1 } : b));
      toast(`"${book.title}" borrowed! Due in 14 days.`, 'success');
      closeModal();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to borrow book', 'error');
    } finally { setBorrowingId(null); }
  };

  const handleSave = async () => {
    if (!form.title || !form.author) { setError('Title and author are required'); return; }
    setSaving(true); setError('');
    try {
      if (modal === 'add') {
        const r = await createBook({ ...form, year: Number(form.year) || undefined, copies: Number(form.copies) });
        setBooks(p => [r.data.data, ...p]);
        toast('Book added!', 'success');
      } else {
        const r = await updateBook(selected._id, { ...form, year: Number(form.year) || undefined, copies: Number(form.copies) });
        setBooks(p => p.map(b => b._id === selected._id ? r.data.data : b));
        toast('Book updated!', 'success');
      }
      closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save book'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    await deleteBook(confirmDelete);
    setBooks(p => p.filter(b => b._id !== confirmDelete));
    setConfirmDelete(null);
    closeModal();
    toast('Book deleted.', 'info');
  };

  const handleIssue = async () => {
    if (!loanMemberId) { setError('Please select a member'); return; }
    setSaving(true); setError('');
    try {
      await issueLoan({ bookId: selected._id, memberId: loanMemberId });
      setBooks(p => p.map(b => b._id === selected._id ? { ...b, available: b.available - 1 } : b));
      const memberName = members.find(m => m._id === loanMemberId)?.name;
      toast(`"${selected.title}" issued to ${memberName}!`, 'success');
      closeModal();
    } catch (err) { setError(err.response?.data?.message || 'Failed to issue book'); }
    finally { setSaving(false); }
  };

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));
  const availCount = books.filter(b => b.available > 0).length;

  const BookActions = ({ b, small }) => {
    const btnStyle = small ? { padding: '4px 8px', fontSize: 11 } : {};
    return (
      <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
        {b.available > 0 && !isAdmin && (
          <button className="btn btn-primary" style={btnStyle} onClick={() => handleBorrow(b)} disabled={borrowingId === b._id}>
            {borrowingId === b._id ? '...' : '📖 Borrow'}
          </button>
        )}
        {b.available > 0 && isAdmin && (
          <button className="btn btn-success" style={btnStyle} onClick={() => openIssue(b)}>Issue</button>
        )}
        {isAdmin && (
          <button className="btn btn-ghost" style={btnStyle} onClick={() => openEdit(b)}>Edit</button>
        )}
      </div>
    );
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Catalog</h1>
          <p className="page-subtitle">{books.length} titles · {availCount} available
            {!isAdmin && <span style={{ color: '#1a3fa3', marginLeft: 8 }}>· Click a book to borrow</span>}
          </p>
        </div>
        {isAdmin && <button className="btn btn-primary" onClick={openAdd}>+ Add Book</button>}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input className="search-bar" placeholder="Search by title or author..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select" style={{ width: 'auto' }} value={genreFilter} onChange={e => setGenreFilter(e.target.value)}>
          <option>All</option>
          {GENRES.map(g => <option key={g}>{g}</option>)}
        </select>
        <div style={{ display: 'flex', border: '1px solid #cc2222', borderRadius: 8, overflow: 'hidden' }}>
          {['grid','list'].map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)} style={{ padding: '8px 14px', background: viewMode === mode ? '#fdeaea' : 'transparent', border: 'none', color: viewMode === mode ? '#cc1414' : '#6a7aaa', fontSize: 13, cursor: 'pointer' }}>
              {mode === 'grid' ? '⊞' : '☰'}
            </button>
          ))}
        </div>
      </div>

      {loading ? <div className="spinner" /> : books.length === 0 ? (
        <div className="empty"><div className="empty-icon">📚</div><div className="empty-text">No books found</div></div>
      ) : viewMode === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
          {books.map(b => (
            <div key={b._id} className="book-card" onClick={() => openView(b)}>
              <div style={{ height: 90, background: b.cover, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10 }}>
                <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 11, color: 'rgba(255,255,255,.85)', textAlign: 'center', lineHeight: 1.4 }}>{b.title}</span>
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#0d1b3e', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div>
                <div style={{ fontSize: 11, color: '#3a4a7a', marginBottom: 10 }}>{b.author}{b.year ? ` · ${b.year}` : ''}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className={`badge badge-${b.available > 0 ? 'green' : 'red'}`}>
                    {b.available > 0 ? `${b.available}/${b.copies}` : 'Out'}
                  </span>
                  <BookActions b={b} small />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>{['Title','Author','Genre','Year','Available','Actions'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {books.map(b => (
                <tr key={b._id} onClick={() => openView(b)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 36, background: b.cover, borderRadius: 3, flexShrink: 0 }} />
                      <span style={{ color: '#0d1b3e', fontWeight: 500 }}>{b.title}</span>
                    </div>
                  </td>
                  <td>{b.author}</td>
                  <td><span className="badge badge-purple">{b.genre}</span></td>
                  <td>{b.year || '—'}</td>
                  <td><span className={`badge badge-${b.available > 0 ? 'green' : 'red'}`}>{b.available ?? 0}/{b.copies}</span></td>
                  <td><BookActions b={b} small /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal — Admin only */}
      {isAdmin && (modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'add' ? 'Add New Book' : 'Edit Book'} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Title *</label><input className="form-input" value={form.title} onChange={e => f('title', e.target.value)} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Author *</label><input className="form-input" value={form.author} onChange={e => f('author', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">ISBN</label><input className="form-input" value={form.isbn} onChange={e => f('isbn', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Genre</label><select className="form-select" value={form.genre} onChange={e => f('genre', e.target.value)}>{GENRES.map(g => <option key={g}>{g}</option>)}</select></div>
            <div className="form-group"><label className="form-label">Year</label><input className="form-input" type="number" value={form.year} onChange={e => f('year', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Copies</label><input className="form-input" type="number" min="1" value={form.copies} onChange={e => f('copies', e.target.value)} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => f('description', e.target.value)} /></div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label className="form-label">Cover Color</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                {COLORS.map(c => <div key={c} onClick={() => f('cover', c)} style={{ width: 28, height: 28, borderRadius: 6, background: c, cursor: 'pointer', border: form.cover === c ? '3px solid #cc1414' : '2px solid transparent' }} />)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Book'}</button>
            {modal === 'edit' && <button className="btn btn-danger" onClick={() => setConfirmDelete(selected._id)}>Delete</button>}
          </div>
        </Modal>
      )}

      {/* Issue to Member Modal — Admin only */}
      {isAdmin && modal === 'issue' && selected && (
        <Modal title="Issue to Member" onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 16px', background: '#f0f4ff', borderRadius: 8, marginBottom: 16, border: '1px solid #d0d8f0' }}>
            <div style={{ width: 36, height: 48, background: selected.cover, borderRadius: 4, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 14, color: '#0d1b3e', fontWeight: 500 }}>{selected.title}</div>
              <div style={{ fontSize: 12, color: '#5cb87a' }}>{selected.available} of {selected.copies} available</div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Select Member *</label>
            <select className="form-select" value={loanMemberId} onChange={e => setLoanMemberId(e.target.value)}>
              <option value="">-- Choose an active member --</option>
              {members.filter(m => m.status === 'active').map(m => <option key={m._id} value={m._id}>{m.name} ({m.email})</option>)}
            </select>
          </div>
          <div style={{ padding: '10px 14px', background: '#f0f4ff', borderRadius: 8, marginBottom: 16, border: '1px solid #d0d8f0', fontSize: 12, color: '#6a7aaa', display: 'flex', gap: 8 }}>
            <span style={{ color: '#cc1414' }}>ℹ</span>
            Due date: <strong style={{ color: '#cc1414' }}>14 days</strong> · Fine: ₱10/day if overdue
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 13 }} onClick={handleIssue} disabled={saving || !loanMemberId}>
            {saving ? 'Issuing...' : 'Confirm & Issue'}
          </button>
        </Modal>
      )}

      {/* View Modal */}
      {modal === 'view' && selected && (
        <Modal title={selected.title} onClose={closeModal}>
          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            <div style={{ width: 80, height: 110, background: selected.cover, borderRadius: 6, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 16, color: '#0d1b3e', fontWeight: 500, marginBottom: 4 }}>{selected.title}</div>
              <div style={{ fontSize: 13, color: '#3a4a7a', marginBottom: 10 }}>by {selected.author}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{selected.genre}</span>
                {selected.year && <span className="badge badge-amber">{selected.year}</span>}
                <span className={`badge badge-${selected.available > 0 ? 'green' : 'red'}`}>{selected.available ?? 0}/{selected.copies} available</span>
              </div>
            </div>
          </div>
          {selected.description && <p style={{ fontSize: 13, color: '#3a4a7a', lineHeight: 1.7, marginBottom: 12 }}>{selected.description}</p>}
          {selected.isbn && <p style={{ fontSize: 12, color: '#6a7aaa', marginBottom: 16 }}>ISBN: {selected.isbn}</p>}

          <div style={{ display: 'flex', gap: 10 }}>
            {isAdmin && <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { closeModal(); setTimeout(() => openEdit(selected), 10); }}>Edit</button>}
            {selected.available > 0 && isAdmin && (
              <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center' }} onClick={() => { closeModal(); setTimeout(() => openIssue(selected), 10); }}>Issue to Member</button>
            )}
            {selected.available > 0 && !isAdmin && (
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: 12 }} onClick={() => handleBorrow(selected)} disabled={borrowingId === selected._id}>
                {borrowingId === selected._id ? 'Borrowing...' : '📖 Borrow This Book'}
              </button>
            )}
            {selected.available === 0 && (
              <div style={{ flex: 1, textAlign: 'center', fontSize: 13, color: '#e05555', padding: '9px 0' }}>All copies are currently out</div>
            )}
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Confirm title="Delete Book" message="This will permanently delete this book from the catalog." onConfirm={handleDelete} onCancel={() => setConfirmDelete(null)} />
      )}
    </div>
  );
}
