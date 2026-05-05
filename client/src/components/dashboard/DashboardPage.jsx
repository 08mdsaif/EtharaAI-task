import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend,
} from 'recharts';
import { format, isPast } from 'date-fns';
import { dashboardAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner, StatCard, StatusBadge, Avatar, SectionHeader } from '../shared/UI';
import { TaskDetailModal } from '../tasks/TaskDetailModal';
const STATUS_COLOR = {
  'todo': '#94a3b8', 'in-progress': '#3b82f6', 'review': '#f59e0b', 'done': '#10b981',
};
export const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewTask, setViewTask] = useState(null);
  const load = () => {
    dashboardAPI.get()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);
  if (loading) return <Spinner center />;
  if (!data)   return <p style={{ color: 'var(--red)' }}>Failed to load dashboard.</p>;
  const { taskStats, overdueTasks, myTasks, projectStats, adminStats, tasksPerUser = [] } = data;
  const pieData = [
    { name: 'To Do',       value: taskStats.todo,             key: 'todo'        },
    { name: 'In Progress', value: taskStats['in-progress'],   key: 'in-progress' },
    { name: 'Review',      value: taskStats.review,           key: 'review'      },
    { name: 'Done',        value: taskStats.done,             key: 'done'        },
  ].filter(d => d.value > 0);
  const barData = [
    { name: 'To Do',       count: taskStats.todo },
    { name: 'In Progress', count: taskStats['in-progress'] },
    { name: 'Review',      count: taskStats.review },
    { name: 'Done',        count: taskStats.done },
  ];
  return (
    <div className="fade-up">
      <SectionHeader
        title={`Good day, ${user.name.split(' ')[0]} 👋`}
        sub="Here's what's happening across your projects"
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon="📋" label="Total Tasks"   value={taskStats.total}             color="var(--indigo)" />
        <StatCard icon="⚡" label="In Progress"   value={taskStats['in-progress']}    color="var(--blue)"   />
        <StatCard icon="🔍" label="In Review"     value={taskStats.review}            color="var(--amber)"  />
        <StatCard icon="✅" label="Done"          value={taskStats.done}              color="var(--green)"  />
      </div>
      {user.role === 'admin' && adminStats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 14, marginBottom: 28 }}>
          <StatCard icon="👥" label="Total Users"    value={adminStats.totalUsers}    color="#8b5cf6" />
          <StatCard icon="📁" label="All Projects"   value={adminStats.totalProjects} color="#ec4899" />
          <StatCard icon="📌" label="All Tasks"      value={adminStats.totalTasks}    color="#14b8a6" />
          <StatCard icon="🟢" label="Active Projects" value={projectStats.active}     color="#f97316" />
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Task Distribution</h3>
          {pieData.length === 0
            ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No tasks yet.</p>
            : (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                    paddingAngle={3} dataKey="value"
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    labelLine={false}>
                    {pieData.map(entry => <Cell key={entry.key} fill={STATUS_COLOR[entry.key]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            )}
        </div>
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Tasks by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'var(--slate-50)' }} />
              <Bar dataKey="count" name="Tasks" radius={[6, 6, 0, 0]}>
                {barData.map(entry => (
                  <Cell key={entry.name} fill={STATUS_COLOR[
                    entry.name === 'To Do' ? 'todo' :
                    entry.name === 'In Progress' ? 'in-progress' :
                    entry.name === 'Review' ? 'review' : 'done'
                  ]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {user.role === 'admin' && tasksPerUser.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Tasks per Team Member</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={tasksPerUser.map(r => ({ name: r.user.name.split(' ')[0], count: r.count }))} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-2)' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" name="Tasks" fill="var(--indigo)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>My Pending Tasks</h3>
            <Link to="/my-tasks" style={{ fontSize: 13, color: 'var(--indigo)', fontWeight: 600 }}>View all →</Link>
          </div>
          {myTasks.length === 0
            ? <p style={{ fontSize: 14, color: 'var(--text-3)' }}>No pending tasks 🎉</p>
            : myTasks.map(t => (
              <div key={t._id}
                onClick={() => setViewTask(t._id)}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }} className="truncate">{t.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{t.project?.name}</span>
                    {t.dueDate && (
                      <span style={{ fontSize: 11, fontWeight: 600, color: isPast(new Date(t.dueDate)) ? 'var(--red)' : 'var(--text-3)' }}>
                        {isPast(new Date(t.dueDate)) ? '⚠ ' : '📅 '}{format(new Date(t.dueDate), 'MMM d')}
                      </span>
                    )}
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
        </div>
        <div className="card" style={{ border: overdueTasks.length > 0 ? '1.5px solid #fecaca' : '1.5px solid var(--border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: overdueTasks.length > 0 ? 'var(--red)' : 'var(--text-1)' }}>
            {overdueTasks.length > 0 ? `⚠ Overdue (${overdueTasks.length})` : 'Overdue Tasks'}
          </h3>
          {overdueTasks.length === 0
            ? <p style={{ fontSize: 14, color: 'var(--text-3)' }}>No overdue tasks 🎉</p>
            : overdueTasks.map(t => (
              <div key={t._id}
                onClick={() => setViewTask(t._id)}
                style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }} className="truncate">{t.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>
                    Due {format(new Date(t.dueDate), 'MMM d, yyyy')}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-3)' }}>• {t.project?.name}</span>
                </div>
                {t.assignee && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 5 }}>
                    <Avatar user={t.assignee} size={18} />
                    <span style={{ fontSize: 11, color: 'var(--text-2)' }}>{t.assignee.name}</span>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
      {viewTask && (
        <TaskDetailModal taskId={viewTask} onClose={() => setViewTask(null)} onUpdated={load} />
      )}
    </div>
  );
};
