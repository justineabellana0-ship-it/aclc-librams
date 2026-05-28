import React, { useEffect, useState, useCallback } from 'react';
import { getUsers, updateUserRole, deleteUser } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Confirm from '../components/Confirm';

export default function Users() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [updatingRole, setUpdatingRole]   = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getUsers().then(r => setUsers(r.data.data)).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingRole(userId);
    try {
      const r = await updateUserRole(userId, newRole);
      setUsers(p => p.map(u => u._id === userId ? r.data.data : u));
      toast(`Role changed to ${newRole === 'admin' ? 'Admin (Librarian)' : 'User'}`, 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update role', 'error');
    } finally { setUpdatingRole(null); }
  };

  const handleDelete = async () => {
    try {
      await deleteUser(confirmDelete);
      setUsers(p => p.filter(u => u._id !== confirmDelete));
      toast('User account deleted.', 'info');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to delete user', 'error');
    } finally { setConfirmDelete(null); }
  };

  const adminCount = users.filter(u => u.role === 'admin').length;
  const userCount  = users.filter(u => u.role === 'user').length;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">User Accounts</h1>
          <p className="page-subtitle">
            {users.length} total · {adminCount} admin (librarian) · {userCount} user
          </p>
        </div>
        <span className="badge badge-amber" style={{ padding: '6px 14px', fontSize: 12 }}>⚙ Admin Only</span>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <span>ℹ</span>
        New accounts from the registration form are automatically <span className="badge badge-blue" style={{ fontSize: 10, margin: '0 4px' }}>👤 User</span>. Promote them to <span className="badge badge-amber" style={{ fontSize: 10, margin: '0 4px' }}>⚙ Admin</span> (Librarian access) here if needed.
      </div>

      {loading ? <div className="spinner" /> : users.length === 0 ? (
        <div className="empty"><div className="empty-icon">👤</div><div className="empty-text">No users found</div></div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>{['Account', 'Email', 'Role', 'Access Level', 'Registered', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {users.map(u => {
                const isSelf = u._id === currentUser?.id;
                return (
                  <tr key={u._id} style={{ opacity: updatingRole === u._id ? 0.5 : 1 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar" style={{ background: u.role === 'admin' ? '#332a10' : '#102033' }}>
                          {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div style={{ color: '#0d1b3e', fontWeight: 500 }}>{u.name}</div>
                          {isSelf && <div style={{ fontSize: 10, color: '#d4a62a' }}>● You</div>}
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.role === 'admin' ? 'amber' : 'blue'}`}>
                        {u.role === 'admin' ? '⚙ Admin' : '👤 User'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: '#8a7f6a' }}>
                      {u.role === 'admin'
                        ? 'Full access (Librarian)'
                        : 'Books & Loans only'}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      {isSelf ? (
                        <span style={{ fontSize: 12, color: '#4a3f2f' }}>Cannot edit own account</span>
                      ) : (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className={`btn ${u.role === 'admin' ? 'btn-ghost' : 'btn-success'}`}
                            style={{ padding: '4px 12px', fontSize: 11 }}
                            onClick={() => handleRoleChange(u._id, u.role === 'admin' ? 'user' : 'admin')}
                            disabled={updatingRole === u._id}
                          >
                            {u.role === 'admin' ? '↓ Make User' : '↑ Make Admin'}
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '4px 10px', fontSize: 11 }}
                            onClick={() => setConfirmDelete(u._id)}
                          >Del</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {confirmDelete && (
        <Confirm
          title="Delete User Account"
          message="This will permanently delete this account. The user will no longer be able to log in."
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
