import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLORS = { todo: 'badge-todo', in_progress: 'badge-progress', done: 'badge-done' };
const PRIORITY_COLORS = { low: 'badge-low', medium: 'badge-medium', high: 'badge-high' };

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium', due_date: '' };

function TaskModal({ task, onClose, onSaved }) {
  const [form, setForm] = useState(task ? {
    title: task.title, description: task.description || '',
    status: task.status, priority: task.priority, due_date: task.due_date?.split('T')[0] || '',
  } : EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      if (task) await taskService.update(task.id, form);
      else await taskService.create(form);
      onSaved();
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs ? errs.map(e => e.message).join(', ') : err.response?.data?.message || 'Error saving task');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{task ? '✏️ Edit Task' : '➕ New Task'}</h2>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input name="title" value={form.title} onChange={handleChange} required placeholder="Task title" />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Optional details…" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const [tasks, setTasks]     = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '' });
  const [loading, setLoading] = useState(false);
  const [modal, setModal]     = useState(null); // null | 'create' | task object
  const [alert, setAlert]     = useState(null);

  const showAlert = (msg, type = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 3000);
  };

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) };
      const { data } = await taskService.list(params);
      setTasks(data.data.tasks);
      setPagination(data.data.pagination);
    } catch (_) {}
    setLoading(false);
  }, [filters]);

  useEffect(() => { fetchTasks(1); }, [fetchTasks]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskService.delete(id);
      showAlert('Task deleted');
      fetchTasks(pagination.page);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const handleSaved = () => {
    setModal(null);
    showAlert(modal === 'create' ? 'Task created!' : 'Task updated!');
    fetchTasks(1);
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '—';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📋 Tasks</h1>
          <p>{isAdmin ? 'All tasks (admin view)' : 'Your personal tasks'}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Task</button>
      </div>

      {alert && (
        <div className={`alert ${alert.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {alert.type === 'error' ? '⚠️' : '✅'} {alert.msg}
        </div>
      )}

      <div className="card">
        <div className="filters">
          <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '.85rem' }}>
            {pagination.total} task{pagination.total !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No tasks yet. Create your first one!</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      {t.description && <div style={{ fontSize: '.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{t.description.slice(0, 60)}{t.description.length > 60 ? '…' : ''}</div>}
                    </td>
                    {isAdmin && <td style={{ fontSize: '.85rem' }}>{t.owner_name}</td>}
                    <td><span className={`badge ${STATUS_COLORS[t.status]}`}>{t.status.replace('_', ' ')}</span></td>
                    <td><span className={`badge ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span></td>
                    <td style={{ fontSize: '.85rem' }}>{formatDate(t.due_date)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" title="Edit" onClick={() => setModal(t)}>✏️</button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(t.id)}>🗑️</button>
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
            <button className="btn btn-ghost btn-sm" disabled={pagination.page <= 1} onClick={() => fetchTasks(pagination.page - 1)}>← Prev</button>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={pagination.page >= pagination.totalPages} onClick={() => fetchTasks(pagination.page + 1)}>Next →</button>
          </div>
        )}
      </div>

      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
