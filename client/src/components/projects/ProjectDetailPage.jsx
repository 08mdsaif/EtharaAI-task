import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, isPast } from 'date-fns';
import { projectAPI, taskAPI, authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal, ConfirmDialog, FormField, Spinner, EmptyState, Avatar,
         StatusBadge, PriorityBadge, ProjectStatusBadge, ProgressBar, RoleBadge, STATUS_META } from '../shared/UI';
import { ProjectForm } from './ProjectsPage';
import { TaskDetailModal } from '../tasks/TaskDetailModal';
const TaskForm = ({ initial, projectId, onSave, onClose }) => {
  const [allUsers, setAllUsers] = useState([]);
  const blank = { title:'', description:'', status:'todo', priority:'medium', assignee:'', dueDate:'', tags:'' };
  const [form, setF] = useState(initial
    ? { ...initial, assignee: initial.assignee?._id || initial.assignee || '', dueDate: initial.dueDate ? initial.dueDate.slice(0,10) : '', tags: (initial.tags||[]).join(', ') }
    : blank
  );
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(f => ({ ...f, [k]: e.target.value }));
  useEffect(() => { authAPI.users().then(r => setAllUsers(r.data)); }, []);
  const submit = async () => {
    if (!form.title.trim()) { toast.error('Task title is required'); return; }
    setBusy(true);
    try {
      await onSave({ ...form, project: projectId, tags: form.tags ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : [], assignee: form.assignee || null });
    } finally { setBusy(false); }
  };
  return (
    <>
      <FormField label="Task Title" required>
        <input className="form-control" value={form.title} onChange={set('title')} placeholder="What needs to be done?" />
      </FormField>
      <FormField label="Description">
        <textarea className="form-control" value={form.description} onChange={set('description')} placeholder="Add more details…" />
      </FormField>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <FormField label="Status">
          <select className="form-control" value={form.status} onChange={set('status')}>
            {['todo','in-progress','review','done'].map(s => <option key={s} value={s}>{s.replace('-',' ')}</option>)}
          </select>
        </FormField>
        <FormField label="Priority">
          <select className="form-control" value={form.priority} onChange={set('priority')}>
            {['low','medium','high','critical'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </FormField>
      </div>
      <FormField label="Assignee">
        <select className="form-control" value={form.assignee} onChange={set('assignee')}>
          <option value="">— Unassigned —</option>
          {allUsers.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
        </select>
      </FormField>
      <FormField label="Due Date">
        <input className="form-control" type="date" value={form.dueDate} onChange={set('dueDate')} />
      </FormField>
      <FormField label="Tags (comma-separated)">
        <input className="form-control" value={form.tags} onChange={set('tags')} placeholder="frontend, bug, feature" />
      </FormField>
      <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={busy || !form.title.trim()}>
          {busy ? 'Saving…' : initial ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </>
  );
};
const TaskCard = ({ task, onEdit, onDelete, onStatusChange, canManage, onView }) => {
  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';
  const [statusBusy, setStatusBusy] = useState(false);
  const handleStatus = async (e) => {
    setStatusBusy(true);
    await onStatusChange(task._id, e.target.value);
    setStatusBusy(false);
  };
  return (
    <div style={{
      background:'var(--surface)', border:`1.5px solid ${overdue ? '#fecaca' : 'var(--border)'}`,
      borderRadius:'var(--radius)', padding:14, marginBottom:10, transition:'box-shadow .15s',
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display:'flex', gap:8 }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:4, lineHeight:1.4, cursor:'pointer', color:'var(--text-1)' }} onClick={() => onView && onView(task._id)}>{task.title}</div>
          {task.description && <div className="clamp-2" style={{ fontSize:12, color:'var(--text-2)', marginBottom:8, lineHeight:1.5 }}>{task.description}</div>}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
            <PriorityBadge priority={task.priority} />
            {task.dueDate && <span style={{ fontSize:11, fontWeight:600, color: overdue ? 'var(--red)' : 'var(--text-3)' }}>
              {overdue ? '⚠ ' : '📅 '}{format(new Date(task.dueDate),'MMM d')}
            </span>}
            {task.comments?.length > 0 && <span style={{ fontSize:11, color:'var(--text-3)' }}>💬 {task.comments.length}</span>}
            {(task.tags||[]).map(tag => <span key={tag} style={{ fontSize:10, padding:'1px 6px', background:'var(--slate-100)', borderRadius:10, color:'var(--text-2)' }}>{tag}</span>)}
          </div>
        </div>
        {task.assignee && <Avatar user={task.assignee} size={28} title={task.assignee.name} />}
      </div>
      <div style={{ display:'flex', gap:6, marginTop:10, paddingTop:10, borderTop:'1px solid var(--border)' }}>
        <select
          className="form-control"
          value={task.status}
          onChange={handleStatus}
          disabled={statusBusy}
          style={{ flex:1, fontSize:11, padding:'4px 8px', height:'auto' }}
        >
          {['todo','in-progress','review','done'].map(s => <option key={s} value={s}>{STATUS_META[s]?.label}</option>)}
        </select>
        {canManage && <>
          <button className="btn btn-ghost btn-xs" onClick={() => onEdit(task)}>Edit</button>
          <button className="btn btn-xs" style={{ border:'1.5px solid #fecaca', background:'none', color:'var(--red)', borderRadius:'var(--radius-sm)', padding:'4px 10px', cursor:'pointer', fontSize:12 }} onClick={() => onDelete(task._id)}>✕</button>
        </>}
      </div>
    </div>
  );
};
const MembersModal = ({ project, onClose, onRefresh, canManage }) => {
  const [allUsers, setAllUsers] = useState([]);
  const [email, setEmail]       = useState('');
  const [role, setRole]         = useState('member');
  const [error, setError]       = useState('');
  const [busy, setBusy]         = useState(false);
  useEffect(() => { authAPI.users().then(r => setAllUsers(r.data)); }, []);
  const members = project.members || [];
  const handleAdd = async () => {
    setError('');
    const found = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) { setError('No user found with that email'); return; }
    setBusy(true);
    try {
      await projectAPI.addMember(project._id, { userId: found._id, role });
      toast.success(`${found.name} added`);
      onRefresh();
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    } finally { setBusy(false); }
  };
  const handleRemove = async (userId) => {
    try {
      await projectAPI.removeMember(project._id, userId);
      toast.success('Member removed');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };
  return (
    <Modal title="Team Members" onClose={onClose} width={460}>
      <div style={{ marginBottom:20 }}>
        {members.map(m => {
          const u        = m.user;
          if (!u) return null;
          const isOwner  = u._id === (project.owner?._id || project.owner);
          return (
            <div key={m._id || u._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <Avatar user={u} size={38} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:600 }}>{u.name} {isOwner && '👑'}</div>
                <div style={{ fontSize:12, color:'var(--text-2)' }}>{u.email}</div>
              </div>
              <RoleBadge role={m.role} />
              {canManage && !isOwner && (
                <button onClick={() => handleRemove(u._id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--red)', fontSize:16, padding:4, borderRadius:4 }}>✕</button>
              )}
            </div>
          );
        })}
      </div>
      {canManage && (
        <div style={{ paddingTop:16, borderTop:'1px solid var(--border)' }}>
          <h4 style={{ fontSize:14, fontWeight:700, marginBottom:12 }}>Add Member</h4>
          <input className="form-control" placeholder="member@email.com" value={email} onChange={e=>setEmail(e.target.value)} style={{ marginBottom:10 }} />
          <select className="form-control" value={role} onChange={e=>setRole(e.target.value)} style={{ marginBottom:10 }}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          {error && <p style={{ fontSize:12, color:'var(--red)', marginBottom:8 }}>⚠ {error}</p>}
          <button className="btn btn-primary" onClick={handleAdd} disabled={busy || !email.trim()}>
            {busy ? 'Adding…' : 'Add Member'}
          </button>
        </div>
      )}
    </Modal>
  );
};
export const ProjectDetailPage = () => {
  const { id }  = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [view,    setView]    = useState('board');  
  const [showTaskForm,    setShowTaskForm]    = useState(false);
  const [editingTask,     setEditingTask]     = useState(null);
  const [editingProject,  setEditingProject]  = useState(false);
  const [showMembers,     setShowMembers]     = useState(false);
  const [deleteTask,      setDeleteTask]      = useState(null);
  const [viewTask,        setViewTask]        = useState(null);
  const [deleteProject,   setDeleteProject]   = useState(false);
  const loadProject = useCallback(() => {
    return projectAPI.get(id).then(r => setProject(r.data)).catch(() => { toast.error('Project not found'); navigate('/projects'); });
  }, [id, navigate]);
  const loadTasks = useCallback(() => {
    return taskAPI.byProject(id).then(r => setTasks(r.data)).catch(console.error);
  }, [id]);
  useEffect(() => {
    setLoading(true);
    Promise.all([loadProject(), loadTasks()]).finally(() => setLoading(false));
  }, [loadProject, loadTasks]);
  if (loading)  return <Spinner center />;
  if (!project) return null;
  const ownerId   = project.owner?._id || project.owner;
  const isOwner   = ownerId === user._id;
  const memberRec = (project.members||[]).find(m => (m.user?._id || m.user) === user._id);
  const isAdmin   = isOwner || memberRec?.role === 'admin' || user.role === 'admin';
  const tc       = project.taskCounts || {};
  const progress = tc.total > 0 ? Math.round(((tc.done||0) / tc.total) * 100) : 0;
  const handleCreateTask = async (data) => {
    try { await taskAPI.create(data); toast.success('Task created'); loadTasks(); setShowTaskForm(false); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  const handleUpdateTask = async (data) => {
    try { await taskAPI.update(editingTask._id, data); toast.success('Task updated'); loadTasks(); setEditingTask(null); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  const handleDeleteTask = async () => {
    try { await taskAPI.remove(deleteTask); toast.success('Task deleted'); loadTasks(); setDeleteTask(null); }
    catch (err) { toast.error('Failed to delete task'); }
  };
  const handleStatusChange = async (taskId, status) => {
    try { await taskAPI.update(taskId, { status }); loadTasks(); }
    catch { toast.error('Failed to update status'); }
  };
  const handleUpdateProject = async (data) => {
    try { await projectAPI.update(id, data); toast.success('Project updated'); loadProject(); setEditingProject(false); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };
  const handleDeleteProject = async () => {
    try { await projectAPI.remove(id); toast.success('Project deleted'); navigate('/projects'); }
    catch (err) { toast.error(err.response?.data?.message || 'Not authorized'); setDeleteProject(false); }
  };
  const COLS = ['todo','in-progress','review','done'];
  return (
    <div className="fade-up">
      <div style={{ display:'flex', alignItems:'flex-start', gap:16, marginBottom:26, flexWrap:'wrap' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>← Back</button>
        <div style={{ flex:1, minWidth:200 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', marginBottom:4 }}>
            <div style={{ width:14, height:14, borderRadius:'50%', background:project.color||'#6366f1', flexShrink:0 }} />
            <h1 style={{ fontSize:20, fontWeight:800, margin:0 }}>{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          {project.description && <p style={{ color:'var(--text-2)', fontSize:13, margin:'0 0 8px' }}>{project.description}</p>}
          <div style={{ display:'flex', gap:16, fontSize:12, color:'var(--text-2)', flexWrap:'wrap', alignItems:'center' }}>
            {project.deadline && <span>📅 {format(new Date(project.deadline),'MMM d, yyyy')}</span>}
            <span>👥 {(project.members||[]).length} members</span>
            <span>📋 {tasks.length} tasks</span>
            <span style={{ display:'flex', alignItems:'center', gap:6 }}>
              <ProgressBar value={progress} color={project.color||'#6366f1'} height={5} />
              <strong>{progress}%</strong>
            </span>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowMembers(true)}>👥 Team</button>
          {isAdmin && <button className="btn btn-ghost btn-sm" onClick={() => setEditingProject(true)}>✏ Edit</button>}
          {(isOwner || user.role==='admin') && <button className="btn btn-danger btn-sm" onClick={() => setDeleteProject(true)}>🗑 Delete</button>}
        </div>
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div style={{ display:'flex', background:'var(--slate-100)', borderRadius:'var(--radius-sm)', padding:3 }}>
          {[['board','Board'],['list','List']].map(([v,l]) => (
            <button key={v} onClick={() => setView(v)} style={{ padding:'6px 18px', border:'none', borderRadius:'var(--radius-sm)', fontSize:13, fontWeight:600, cursor:'pointer', background: view===v ? 'var(--surface)' : 'transparent', color: view===v ? 'var(--indigo)' : 'var(--text-2)', boxShadow: view===v ? 'var(--shadow-sm)' : 'none', transition:'all .15s' }}>
              {l}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowTaskForm(true)}>+ Add Task</button>
      </div>
      {view === 'board' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, overflowX:'auto' }}>
          {COLS.map(col => {
            const meta  = STATUS_META[col];
            const colTasks = tasks.filter(t => t.status === col);
            return (
              <div key={col} style={{ background:'var(--slate-50)', border:'1.5px solid var(--border)', borderRadius:'var(--radius)', padding:14, minHeight:320 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                    <span style={{ width:9, height:9, borderRadius:'50%', background:meta.dot, display:'inline-block' }} />
                    <span style={{ fontSize:13, fontWeight:700 }}>{meta.label}</span>
                  </div>
                  <span style={{ fontSize:12, fontWeight:700, padding:'2px 8px', borderRadius:10, background:meta.bg, color:meta.color }}>{colTasks.length}</span>
                </div>
                {colTasks.length === 0 && <p style={{ fontSize:12, color:'var(--text-3)', textAlign:'center', padding:'20px 0' }}>Empty</p>}
                {colTasks.map(t => (
                  <TaskCard key={t._id} task={t} onEdit={setEditingTask} onDelete={setDeleteTask} onStatusChange={handleStatusChange} canManage={isAdmin} onView={setViewTask} />
                ))}
              </div>
            );
          })}
        </div>
      )}
      {view === 'list' && (
        <div style={{ background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 130px 100px 100px 110px 90px', padding:'11px 18px', background:'var(--slate-50)', fontSize:12, fontWeight:700, color:'var(--text-2)', gap:10, borderBottom:'1.5px solid var(--border)' }}>
            <span>TASK</span><span>ASSIGNEE</span><span>STATUS</span><span>PRIORITY</span><span>DUE</span><span>ACTIONS</span>
          </div>
          {tasks.length === 0 && <EmptyState icon="📋" title="No tasks yet" desc="Add your first task." />}
          {tasks.map(t => {
            const overdue = t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'done';
            return (
              <div key={t._id} style={{ display:'grid', gridTemplateColumns:'1fr 130px 100px 100px 110px 90px', padding:'12px 18px', borderTop:'1px solid var(--border)', alignItems:'center', gap:10 }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:600 }}>{t.title}</div>
                  {t.description && <div className="truncate" style={{ fontSize:12, color:'var(--text-2)', marginTop:2 }}>{t.description}</div>}
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  {t.assignee ? <><Avatar user={t.assignee} size={22} /><span style={{ fontSize:12, color:'var(--text-2)' }}>{t.assignee.name.split(' ')[0]}</span></> : <span style={{ fontSize:12, color:'var(--text-3)' }}>—</span>}
                </div>
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
                <span style={{ fontSize:12, color: overdue ? 'var(--red)' : 'var(--text-2)', fontWeight: overdue ? 700 : 400 }}>
                  {t.dueDate ? format(new Date(t.dueDate),'MMM d, yyyy') : '—'}
                </span>
                <div style={{ display:'flex', gap:6 }}>
                  {isAdmin && <><button className="btn btn-ghost btn-xs" onClick={() => setEditingTask(t)}>Edit</button>
                  <button className="btn btn-xs" style={{ border:'1.5px solid #fecaca', background:'none', color:'var(--red)', borderRadius:'var(--radius-sm)', padding:'4px 8px', cursor:'pointer', fontSize:11 }} onClick={() => setDeleteTask(t._id)}>✕</button></>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {showTaskForm   && <Modal title="New Task"    onClose={() => setShowTaskForm(false)}><TaskForm projectId={id} onSave={handleCreateTask} onClose={() => setShowTaskForm(false)} /></Modal>}
      {editingTask    && <Modal title="Edit Task"   onClose={() => setEditingTask(null)}>  <TaskForm initial={editingTask} projectId={id} onSave={handleUpdateTask} onClose={() => setEditingTask(null)} /></Modal>}
      {editingProject && <Modal title="Edit Project" onClose={() => setEditingProject(false)}><ProjectForm initial={project} onSave={handleUpdateProject} onClose={() => setEditingProject(false)} /></Modal>}
      {showMembers    && <MembersModal project={project} onClose={() => setShowMembers(false)} onRefresh={loadProject} canManage={isAdmin} />}
      {deleteTask     && <ConfirmDialog message="Delete this task permanently?" onConfirm={handleDeleteTask} onCancel={() => setDeleteTask(null)} />}
      {viewTask       && <TaskDetailModal taskId={viewTask} onClose={() => setViewTask(null)} onUpdated={loadTasks} />}
      {deleteProject  && <ConfirmDialog message={`Delete "${project.name}" and all its tasks?`} onConfirm={handleDeleteProject} onCancel={() => setDeleteProject(false)} />}
    </div>
  );
};
