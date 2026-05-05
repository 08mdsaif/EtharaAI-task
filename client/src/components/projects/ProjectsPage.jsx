import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { projectAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal, FormField, Spinner, EmptyState, AvatarGroup, ProgressBar,
         ProjectStatusBadge, PriorityBadge, SectionHeader } from '../shared/UI';
const COLORS = ['#6366f1','#3b82f6','#10b981','#f59e0b','#ef4444','#ec4899','#8b5cf6','#14b8a6','#f97316'];
export const ProjectForm = ({ initial, onSave, onClose }) => {
  const blank = { name:'', description:'', status:'active', priority:'medium', deadline:'', color:'#6366f1', tags:'' };
  const [form, setF] = useState(initial
    ? { ...initial, tags: (initial.tags||[]).join(', '), deadline: initial.deadline ? initial.deadline.slice(0,10) : '' }
    : blank
  );
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(f => ({ ...f, [k]: e.target.value }));
  const submit = async () => {
    if (!form.name.trim()) { toast.error('Project name is required'); return; }
    setBusy(true);
    try {
      await onSave({ ...form, tags: form.tags ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : [] });
    } finally { setBusy(false); }
  };
  return (
    <>
      <FormField label="Project Name" required>
        <input className="form-control" value={form.name} onChange={set('name')} placeholder="My awesome project" />
      </FormField>
      <FormField label="Description">
        <textarea className="form-control" value={form.description} onChange={set('description')} placeholder="What is this project about?" />
      </FormField>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <FormField label="Status">
          <select className="form-control" value={form.status} onChange={set('status')}>
            {['active','on-hold','completed','archived'].map(s => <option key={s} value={s}>{s.replace('-',' ')}</option>)}
          </select>
        </FormField>
        <FormField label="Priority">
          <select className="form-control" value={form.priority} onChange={set('priority')}>
            {['low','medium','high','critical'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </FormField>
      </div>
      <FormField label="Deadline">
        <input className="form-control" type="date" value={form.deadline} onChange={set('deadline')} />
      </FormField>
      <FormField label="Tags (comma-separated)">
        <input className="form-control" value={form.tags} onChange={set('tags')} placeholder="design, frontend, api" />
      </FormField>
      <FormField label="Color">
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', paddingTop:4 }}>
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => setF(f=>({...f,color:c}))}
              style={{ width:28, height:28, borderRadius:'50%', background:c, border: form.color===c ? '3px solid var(--text-1)' : '3px solid transparent', cursor:'pointer', transition:'border .1s' }}
            />
          ))}
        </div>
      </FormField>
      <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={busy || !form.name.trim()}>
          {busy ? 'Saving…' : initial ? 'Save Changes' : 'Create Project'}
        </button>
      </div>
    </>
  );
};
const ProjectCard = ({ project, onClick }) => {
  const { user } = useAuth();
  const tc       = project.taskCounts || {};
  const progress = tc.total > 0 ? Math.round((tc.done / tc.total) * 100) : 0;
  const members  = (project.members || []).map(m => m.user).filter(Boolean);
  const isOwner  = project.owner?._id === user._id || project.owner === user._id;
  return (
    <div className="card fade-up" onClick={onClick} style={{ cursor:'pointer', position:'relative', overflow:'hidden', paddingTop:22, transition:'box-shadow .2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
    >
      <div style={{ position:'absolute', top:0, left:0, right:0, height:5, background: project.color || '#6366f1' }} />
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:8 }}>
        <h3 style={{ fontSize:15, fontWeight:700, flex:1, paddingRight:8, lineHeight:1.3 }}>{project.name}</h3>
        <ProjectStatusBadge status={project.status} />
      </div>
      {project.description && (
        <p className="clamp-2" style={{ fontSize:13, color:'var(--text-2)', marginBottom:12, lineHeight:1.55 }}>{project.description}</p>
      )}
      <div style={{ marginBottom:14 }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:5 }}>
          <span style={{ color:'var(--text-2)' }}>Progress</span>
          <span style={{ fontWeight:700 }}>{progress}%</span>
        </div>
        <ProgressBar value={progress} color={project.color || '#6366f1'} />
      </div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <AvatarGroup users={members} max={4} size={26} />
        <div style={{ display:'flex', gap:12, fontSize:12, color:'var(--text-2)', alignItems:'center' }}>
          <span title="Tasks">📋 {tc.total || 0}</span>
          {project.deadline && <span title="Deadline">📅 {format(new Date(project.deadline),'MMM d')}</span>}
          {isOwner && <span title="You own this" style={{ color:'var(--indigo)' }}>👑</span>}
          <PriorityBadge priority={project.priority} />
        </div>
      </div>
    </div>
  );
};
export const ProjectsPage = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter]     = useState('all');
  const load = useCallback(() => {
    setLoading(true);
    projectAPI.list()
      .then(r => setProjects(r.data))
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, [load]);
  const handleCreate = async (data) => {
    try {
      await projectAPI.create(data);
      toast.success('Project created!');
      load();
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    }
  };
  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter);
  return (
    <div>
      <SectionHeader
        title="Projects"
        sub={`${projects.length} project${projects.length !== 1 ? 's' : ''}`}
        action={<button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Project</button>}
      />
      <div style={{ display:'flex', gap:8, marginBottom:22, flexWrap:'wrap' }}>
        {[['all','All'],['active','Active'],['on-hold','On Hold'],['completed','Completed'],['archived','Archived']].map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)} style={{
            padding:'6px 16px', borderRadius:20, border:'1.5px solid',
            borderColor: filter===v ? 'var(--indigo)' : 'var(--border)',
            background:  filter===v ? 'var(--indigo)' : 'transparent',
            color:       filter===v ? '#fff' : 'var(--text-2)',
            fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .15s',
          }}>
            {l} {v !== 'all' && <span style={{ opacity:.7 }}>({projects.filter(p=>p.status===v).length})</span>}
          </button>
        ))}
      </div>
      {loading ? <Spinner center /> : filtered.length === 0 ? (
        <EmptyState icon="📁" title="No projects found"
          desc={filter==='all' ? "Create your first project to get started." : `No ${filter} projects.`}
          action={filter==='all' && <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Project</button>}
        />
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:18 }}>
          {filtered.map(p => (
            <ProjectCard key={p._id} project={p} onClick={() => navigate(`/projects/${p._id}`)} />
          ))}
        </div>
      )}
      {showForm && (
        <Modal title="Create New Project" onClose={() => setShowForm(false)}>
          <ProjectForm onSave={handleCreate} onClose={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
};
