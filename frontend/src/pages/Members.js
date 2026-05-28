import React, { useEffect, useState, useCallback } from 'react';
import { getUsers, getUser, updateUserRole, updateUserStatus, deleteUser } from '../api/services';
import Modal from '../components/Modal';
import Confirm from '../components/Confirm';
import { useToast } from '../context/ToastContext';

export default function Members() {
  const toast = useToast();
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected]     = useState(null);
  const [selectedLoans, setSelectedLoans] = useState([]);
  const [viewModal, setViewModal]   = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmSuspend, setConfirmSuspend] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getUsers({ search, status: statusFilter })
      .then(r => setUsers(r.data.data))
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openView = async (u) => {
    setSelected(u);
    setViewModal(true);
    try {
      const r = await getUser(u._id);
      setSelectedLoans(r.data.loans || []);
    } catch { setSelectedLoans([]); }
  };
  const closeView = () => { setViewModal(false); setSelected(null); setSelectedLoans([]); };

  const handleToggleStatus = async () => {
    const u = confirmSuspend;
    setConfirmSuspend(null);
    const newStatus = u.status === 'active' ? 'suspended' : 'active';
    try {
      const r = await updateUserStatus(u._id, newStatus);
      setUsers(p => p.map(x => x._id === u._id ? r.data.data : x));
      if (selected?._id === u._id) setSelected(r.data.data);
      toast(`${u.name} ${newStatus === 'suspended' ? 'suspended' : 'reinstated'}.`, newStatus === 'suspended' ? 'error' : 'success');
    } catch (err) { toast(err.response?.data?.message || 'Failed to update status', 'error'); }
  };

  const handleRoleChange = async (u, newRole) => {
    try {
      const r = await updateUserRole(u._id, newRole);
      setUsers(p => p.map(x => x._id === u._id ? r.data.data : x));
      if (selected?._id === u._id) setSelected(r.data.data);
      toast(`${u.name} is now ${newRole === 'admin' ? 'an Admin' : 'a User'}.`, 'success');
    } catch (err) { toast(err.response?.data?.message || 'Failed to change role', 'error'); }
  };

  const handleDelete = async () => {
    try {
      await deleteUser(confirmDelete);
      setUsers(p => p.filter(u => u._id !== confirmDelete));
      closeView();
      toast('User account deleted.', 'info');
    } catch (err) { toast(err.response?.data?.message || 'Failed to delete user', 'error'); }
    finally { setConfirmDelete(null); }
  };

  const activeCount    = users.filter(u => u.status === 'active').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Members</h1>
          <p className="page-subtitle">
            {users.length} registered users · {activeCount} active · {suspendedCount} suspended
          </p>
        </div>
      </div>

      {/* Info banner */}
      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <span>ℹ</span>
        Members are users who created an account via the <strong>Sign Up</strong> page. New members appear here automatically.
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            className="search-bar"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'active', 'suspended'].map(s => (
            <button
              key={s}
              className={`filter-pill ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
              style={{ textTransform: 'capitalize' }}
            >{s}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="spinner" /> : users.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">👥</div>
          <div className="empty-text">
            {search || statusFilter !== 'all'
              ? 'No users match your search'
              : 'No users have registered yet. Share the app link so users can create accounts!'}
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {['Member', 'Email', 'Role', 'Joined', 'Borrowed', 'Status', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ cursor: 'pointer' }} onClick={() => openView(u)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar" style={{ background: u.role === 'admin' ? '#fdeaea' : '#102033', color: u.role === 'admin' ? '#cc1414' : '#1a3fa3' }}>
                        {u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ color: '#0d1b3e', fontWeight: 500 }}>{u.name}</span>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge badge-${u.role === 'admin' ? 'amber' : 'blue'}`}>
                      {u.role === 'admin' ? '⚙ Admin' : '◎ User'}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span style={{ color: u.borrowedCount > 0 ? '#cc1414' : '#6a7aaa', fontWeight: u.borrowedCount > 0 ? 500 : 400 }}>
                      {u.borrowedCount || 0}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${u.status === 'active' ? 'green' : 'red'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className={`btn ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                        style={{ padding: '4px 10px', fontSize: 11 }}
                        onClick={() => setConfirmSuspend(u)}
                      >
                        {u.status === 'active' ? 'Suspend' : 'Reinstate'}
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '4px 10px', fontSize: 11 }}
                        onClick={() => setConfirmDelete(u._id)}
                      >Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View User Profile Modal */}
      {viewModal && selected && (
        <Modal title="User Profile" onClose={closeView}>
          {/* Header */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
            <div className="avatar" style={{ width: 52, height: 52, fontSize: 18, background: selected.role === 'admin' ? '#fdeaea' : '#102033', color: selected.role === 'admin' ? '#cc1414' : '#1a3fa3' }}>
              {selected.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 16, color: '#0d1b3e', fontWeight: 500 }}>{selected.name}</div>
              <div style={{ fontSize: 13, color: '#3a4a7a' }}>{selected.email}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <span className={`badge badge-${selected.status === 'active' ? 'green' : 'red'}`}>{selected.status}</span>
                <span className={`badge badge-${selected.role === 'admin' ? 'amber' : 'blue'}`}>{selected.role}</span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div style={{ background: '#f5f7ff', borderRadius: 8, padding: 14, marginBottom: 16, fontSize: 13 }}>
            {[
              ['Joined', new Date(selected.createdAt).toLocaleDateString()],
              ['Currently Borrowed', selected.borrowedCount || 0],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eef1fa' }}>
                <span style={{ color: '#6a7aaa' }}>{k}</span>
                <span style={{ color: '#0d1b3e' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Recent loans */}
          {selectedLoans.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: '#6a7aaa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>Recent Loans</div>
              {selectedLoans.slice(0, 4).map(l => (
                <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #eef1fa' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    {l.bookId?.cover && <div style={{ width: 20, height: 28, background: l.bookId.cover, borderRadius: 2, flexShrink: 0 }} />}
                    <span style={{ fontSize: 12, color: '#0d1b3e' }}>{l.bookTitle || l.bookId?.title}</span>
                  </div>
                  <span className={`badge badge-${l.status === 'overdue' ? 'red' : l.status === 'returned' ? 'green' : 'blue'}`} style={{ fontSize: 10 }}>{l.status}</span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              className={`btn ${selected.status === 'active' ? 'btn-danger' : 'btn-success'}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => { setConfirmSuspend(selected); closeView(); }}
            >
              {selected.status === 'active' ? 'Suspend User' : 'Reinstate User'}
            </button>
            <button
              className="btn btn-ghost"
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => handleRoleChange(selected, selected.role === 'admin' ? 'user' : 'admin')}
            >
              {selected.role === 'admin' ? '↓ Make User' : '↑ Make Admin'}
            </button>
          </div>
          <button
            className="btn btn-danger"
            style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
            onClick={() => { setConfirmDelete(selected._id); closeView(); }}
          >Delete Account</button>
        </Modal>
      )}

      {/* Confirm Suspend/Reinstate */}
      {confirmSuspend && (
        <Confirm
          title={confirmSuspend.status === 'active' ? 'Suspend User' : 'Reinstate User'}
          message={
            confirmSuspend.status === 'active'
              ? `Suspend ${confirmSuspend.name}? They will not be able to log in until reinstated.`
              : `Reinstate ${confirmSuspend.name}? They will be able to log in again.`
          }
          onConfirm={handleToggleStatus}
          onCancel={() => setConfirmSuspend(null)}
          danger={confirmSuspend.status === 'active'}
        />
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <Confirm
          title="Delete User Account"
          message="This permanently deletes this user account. Their loan history will remain. This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
