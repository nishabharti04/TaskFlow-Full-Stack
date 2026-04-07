import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskService, userService } from '../services/api';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [tasksRes] = await Promise.all([
          taskService.list({ limit: 100 }),
        ]);
        const tasks = tasksRes.data.data.tasks;
        const byStatus = { todo: 0, in_progress: 0, done: 0 };
        tasks.forEach((t) => { if (byStatus[t.status] !== undefined) byStatus[t.status]++; });

        let userCount = null;
        if (isAdmin) {
          const usersRes = await userService.list({ limit: 1 });
          userCount = usersRes.data.data.pagination.total;
        }

        setStats({ total: tasksRes.data.data.pagination.total, byStatus, userCount });
      } catch (_) {}
      setLoading(false);
    };
    fetchStats();
  }, [isAdmin]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>👋 Hello, {user?.name}!</h1>
          <p>Here's what's happening with your tasks today.</p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
      </div>

      <div className="card-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-value">{stats?.total ?? '—'}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔵</div>
          <div className="stat-value">{stats?.byStatus.todo ?? '—'}</div>
          <div className="stat-label">To Do</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🟡</div>
          <div className="stat-value">{stats?.byStatus.in_progress ?? '—'}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🟢</div>
          <div className="stat-value">{stats?.byStatus.done ?? '—'}</div>
          <div className="stat-label">Completed</div>
        </div>
        {isAdmin && (
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats?.userCount ?? '—'}</div>
            <div className="stat-label">Total Users</div>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 12 }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/tasks" className="btn btn-primary">📋 Manage Tasks</Link>
          {isAdmin && <Link to="/admin" className="btn btn-ghost">🛡️ Admin Panel</Link>}
          <a href="http://localhost:5000/api-docs" target="_blank" rel="noreferrer" className="btn btn-ghost">
            📚 API Docs
          </a>
        </div>
      </div>
    </div>
  );
}
