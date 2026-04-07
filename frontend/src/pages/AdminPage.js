import React, { useState, useEffect, useCallback } from 'react';
import { userService } from '../services/api';

export default function AdminPage() {
  const [users, setUsers]     = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert]     = useState(null);

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await userService.list({ page, limit: 10 });
      setUsers(data.data.users);
      setPagination(data.data.pagination);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(1); }, [fetchUsers]);

  const toggleActive = async (user) => {
    try {
      await userService.update(user.id, { is_active: !user.is_active });
      showAlert(`User ${user.is_active ? 'deactivated' : 'activated'}`);
      fetchUsers(pagination.page);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const toggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    try {
      await userService.update(user.id, { role: newRole });
      showAlert(`Role updated to ${newRole}`);
      fetchUsers(pagination.page);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>🛡️ Admin Panel</h1>
          <p>Manage users and their permissions</p>
        </div>
      </div>

      {alert && (
        <div className={`alert ${alert.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {alert.type === 'error' ? '⚠️' : '✅'} {alert.msg}
        </div>
      )}

      <div className="card">
        <div style={{ marginBottom: 14, color: 'var(--text-muted)', fontSize: '.9rem' }}>
          {pagination.total} registered users
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td style={{ fontSize: '.88rem' }}>{u.email}</td>
                    <td>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td>
                      <span style={{ color: u.is_active ? 'var(--success)' : 'var(--danger)', fontWeight: 600, fontSize: '.85rem' }}>
                        {u.is_active ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td style={{ fontSize: '.83rem', color: 'var(--text-muted)' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(u)} title={u.is_active ? 'Deactivate' : 'Activate'}>
                          {u.is_active ? '🚫' : '✅'}
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleRole(u)} title="Toggle role">
                          {u.role === 'admin' ? '👤' : '🛡️'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchUsers(pagination.page - 1)}>← Prev</button>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.totalPages} onClick={() => fetchUsers(pagination.page + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
