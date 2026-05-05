import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, isPast } from 'date-fns';
import { taskAPI } from '../../services/api';
import { Spinner, EmptyState, StatusBadge, PriorityBadge, SectionHeader } from '../shared/UI';
import { TaskDetailModal } from './TaskDetailModal';
export const MyTasksPage = () => {
  const [tasks,    setTasks]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all');
  const [viewTask, setViewTask] = useState(null);
  const load = useCallback(() => {
    setLoading(true);
    taskAPI.myTasks()
      .then(r => setTasks(r.data))
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);
  const handleStatus = async (taskId, status) => {
    try { await taskAPI.update(taskId, { status }); load(); }
    catch { toast.error('Failed to update status'); }
  };
  const overdueCount = tasks.filter(t =>
    t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'done'
  ).length;
  const filtered = filter === 'all'     ? tasks
    : filter === 'overdue'              ? tasks.filter(t => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'done')
    : tasks.filter(t => t.status === filter);
  return (
    <div>
      <SectionHeader
        title="My Tasks"
        sub={`${tasks.length} task${tasks.length !== 1 ? 's' : ''} assigned to you`}
      />
      <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap' }}>
        {[
          ['all',         'All Tasks'],
          ['todo',        'To Do'],
          ['in-progress', 'In Progress'],
          ['review',      'Review'],
          ['done',        'Done'],
          ['overdue',     `⚠ Overdue${overdueCount > 0 ? ` (${overdueCount})` : ''}`],
        ].map(([v, l]) => (
          <button key={v} onClick={() => setFilter(v)} style={{
            padding: '6px 16px', borderRadius: 20, border: '1.5px solid',
            borderColor: filter === v ? (v === 'overdue' ? 'var(--red)' : 'var(--indigo)') : 'var(--border)',
            background:  filter === v ? (v === 'overdue' ? 'var(--red)' : 'var(--indigo)') : 'transparent',
            color:       filter === v ? '#fff' : (v === 'overdue' && overdueCount > 0 ? 'var(--red)' : 'var(--text-2)'),
            fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .15s',
          }}>
            {l}
          </button>
        ))}
      </div>
      {loading ? <Spinner center /> : filtered.length === 0 ? (
        <EmptyState icon="✅"
          title={filter === 'all' ? 'No tasks assigned' : `No ${filter} tasks`}
          desc={filter === 'all' ? 'Tasks assigned to you will appear here.' : ''}
        />
      ) : (
        <div style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px 100px 100px 120px 110px', padding: '11px 20px', background: 'var(--slate-50)', fontSize: 12, fontWeight: 700, color: 'var(--text-2)', gap: 10, borderBottom: '1.5px solid var(--border)' }}>
            <span>TASK</span><span>PROJECT</span><span>STATUS</span><span>PRIORITY</span><span>DUE DATE</span><span>ACTIONS</span>
          </div>
          {filtered.map(t => {
            const overdue = t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'done';
            return (
              <div key={t._id} style={{
                display: 'grid', gridTemplateColumns: '1fr 180px 100px 100px 120px 110px',
                padding: '13px 20px', borderTop: '1px solid var(--border)',
                alignItems: 'center', gap: 10,
                background: overdue ? 'rgba(254,242,242,.45)' : 'transparent',
                transition: 'background .15s',
              }}
                onMouseEnter={e => !overdue && (e.currentTarget.style.background = 'var(--slate-50)')}
                onMouseLeave={e => !overdue && (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ cursor: 'pointer' }} onClick={() => setViewTask(t._id)}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{t.title}</div>
                  {t.description && (
                    <div className="truncate" style={{ fontSize: 12, color: 'var(--text-2)' }}>{t.description}</div>
                  )}
                  {(t.tags || []).length > 0 && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      {t.tags.map(tag => (
                        <span key={tag} style={{ fontSize: 10, padding: '1px 7px', background: 'var(--slate-100)', borderRadius: 10, color: 'var(--text-2)' }}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  {t.project ? (
                    <Link to={`/projects/${t.project._id || t.project}`}
                      style={{ fontSize: 12, fontWeight: 600, color: 'var(--indigo)', display: 'flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}
                      onClick={e => e.stopPropagation()}
                    >
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: t.project.color || '#6366f1', flexShrink: 0, display: 'inline-block' }} />
                      <span className="truncate">{t.project.name}</span>
                    </Link>
                  ) : <span style={{ fontSize: 12, color: 'var(--text-3)' }}>—</span>}
                </div>
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
                <span style={{ fontSize: 12, color: overdue ? 'var(--red)' : 'var(--text-2)', fontWeight: overdue ? 700 : 400 }}>
                  {overdue && '⚠ '}{t.dueDate ? format(new Date(t.dueDate), 'MMM d, yyyy') : '—'}
                </span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <select
                    className="form-control"
                    value={t.status}
                    onChange={e => handleStatus(t._id, e.target.value)}
                    style={{ fontSize: 11, padding: '4px 6px', height: 'auto', minWidth: 0 }}
                  >
                    {['todo','in-progress','review','done'].map(s => (
                      <option key={s} value={s}>{s.replace('-',' ')}</option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {viewTask && (
        <TaskDetailModal taskId={viewTask} onClose={() => setViewTask(null)} onUpdated={load} />
      )}
    </div>
  );
};
