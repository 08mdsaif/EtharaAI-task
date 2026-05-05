
import { useEffect } from 'react';
export const Spinner = ({ size = 24, center = false }) => (
  <div style={center ? { display:'flex',justifyContent:'center',padding:'40px 0' } : {}}>
    <div className="spinner" style={{ width: size, height: size }} />
  </div>
);
const COLORS = ['#6366f1','#f59e0b','#10b981','#3b82f6','#ec4899','#8b5cf6','#14b8a6','#f97316'];
export const Avatar = ({ user, size = 32, style = {} }) => {
  if (!user) return null;
  const initials = (user.avatar || user.name || '?').slice(0, 2).toUpperCase();
  const color    = COLORS[(user.name || '').charCodeAt(0) % COLORS.length];
  return (
    <div style={{
      width:          size, height:     size,
      borderRadius:   '50%', background: color,
      color:          '#fff', display:    'flex',
      alignItems:     'center', justifyContent: 'center',
      fontSize:       size * 0.36, fontWeight: 700,
      flexShrink:     0, userSelect: 'none', ...style,
    }}>
      {initials}
    </div>
  );
};
export const AvatarGroup = ({ users = [], max = 4, size = 28 }) => (
  <div style={{ display:'flex', alignItems:'center' }}>
    {users.slice(0, max).map((u, i) => (
      <div key={u._id || i} title={u.name} style={{ marginLeft: i > 0 ? -(size * 0.3) : 0, border: '2px solid #fff', borderRadius: '50%', flexShrink: 0 }}>
        <Avatar user={u} size={size} />
      </div>
    ))}
    {users.length > max && (
      <div style={{ marginLeft: -(size * 0.3), width: size, height: size, borderRadius: '50%', background: 'var(--slate-200)', border: '2px solid #fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize: 10, fontWeight: 700, color: 'var(--text-2)', flexShrink: 0 }}>
        +{users.length - max}
      </div>
    )}
  </div>
);
export const STATUS_META = {
  'todo':        { label: 'To Do',       color:'#64748b', bg:'#f1f5f9', dot:'#94a3b8' },
  'in-progress': { label: 'In Progress', color:'#1d4ed8', bg:'#eff6ff', dot:'#3b82f6' },
  'review':      { label: 'Review',      color:'#92400e', bg:'#fffbeb', dot:'#f59e0b' },
  'done':        { label: 'Done',        color:'#065f46', bg:'#f0fdf4', dot:'#10b981' },
};
export const PRIORITY_META = {
  'low':      { label: 'Low',      color:'#475569', bg:'#f1f5f9' },
  'medium':   { label: 'Medium',   color:'#1d4ed8', bg:'#eff6ff' },
  'high':     { label: 'High',     color:'#92400e', bg:'#fffbeb' },
  'critical': { label: 'Critical', color:'#991b1b', bg:'#fef2f2' },
};
export const PROJECT_STATUS_META = {
  'active':    { label:'Active',    color:'#065f46', bg:'#f0fdf4' },
  'completed': { label:'Completed', color:'#3730a3', bg:'#eef2ff' },
  'on-hold':   { label:'On Hold',   color:'#92400e', bg:'#fffbeb' },
  'archived':  { label:'Archived',  color:'#475569', bg:'#f1f5f9' },
};
export const StatusBadge = ({ status }) => {
  const m = STATUS_META[status] || STATUS_META['todo'];
  return (
    <span className="badge" style={{ color: m.color, background: m.bg }}>
      <span style={{ width:6,height:6,borderRadius:'50%',background:m.dot,display:'inline-block',flexShrink:0 }} />
      {m.label}
    </span>
  );
};
export const PriorityBadge = ({ priority }) => {
  const m = PRIORITY_META[priority] || PRIORITY_META['medium'];
  return <span className="badge" style={{ color: m.color, background: m.bg }}>{m.label}</span>;
};
export const ProjectStatusBadge = ({ status }) => {
  const m = PROJECT_STATUS_META[status] || PROJECT_STATUS_META['active'];
  return <span className="badge" style={{ color: m.color, background: m.bg }}>{m.label}</span>;
};
export const RoleBadge = ({ role }) => (
  <span className="badge" style={{ color: role==='admin'?'#3730a3':'#374151', background: role==='admin'?'#eef2ff':'#f1f5f9' }}>
    {role === 'admin' ? '⚡ Admin' : 'Member'}
  </span>
);
export const Modal = ({ title, onClose, children, width = 520 }) => {
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box fade-up" style={{ maxWidth: width }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'22px 24px 0' }}>
          <h2 style={{ fontSize:18, fontWeight:700 }}>{title}</h2>
          <button onClick={onClose} className="btn btn-icon btn-ghost" style={{ fontSize:18, lineHeight:1 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
};
export const FormField = ({ label, error, required, children }) => (
  <div style={{ marginBottom:16 }}>
    {label && (
      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'var(--text-2)', marginBottom:6 }}>
        {label}{required && <span style={{color:'var(--red)',marginLeft:3}}>*</span>}
      </label>
    )}
    {children}
    {error && <p style={{ fontSize:12, color:'var(--red)', marginTop:4 }}>{error}</p>}
  </div>
);
export const EmptyState = ({ icon = '📭', title, desc, action }) => (
  <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--text-2)' }} className="fade-up">
    <div style={{ fontSize:52, marginBottom:16 }}>{icon}</div>
    <h3 style={{ fontSize:18, fontWeight:700, color:'var(--text-1)', marginBottom:8 }}>{title}</h3>
    {desc  && <p  style={{ fontSize:14, marginBottom:20, color:'var(--text-2)' }}>{desc}</p>}
    {action}
  </div>
);
export const ConfirmDialog = ({ message, onConfirm, onCancel, danger = true }) => (
  <Modal title="Confirm" onClose={onCancel} width={400}>
    <p style={{ fontSize:15, color:'var(--text-2)', marginBottom:24 }}>{message}</p>
    <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
      <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Confirm</button>
    </div>
  </Modal>
);
export const ProgressBar = ({ value, color = 'var(--indigo)', height = 6 }) => (
  <div style={{ height, background:'var(--slate-100)', borderRadius:height, overflow:'hidden' }}>
    <div style={{ height:'100%', width:`${Math.min(100,Math.max(0,value))}%`, background:color, borderRadius:height, transition:'width .4s ease' }} />
  </div>
);
export const StatCard = ({ icon, label, value, color = 'var(--indigo)', sub }) => (
  <div className="card fade-up" style={{ display:'flex', flexDirection:'column', gap:4 }}>
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
      <span style={{ fontSize:13, fontWeight:600, color:'var(--text-2)' }}>{label}</span>
      <span style={{ fontSize:22 }}>{icon}</span>
    </div>
    <span style={{ fontSize:34, fontWeight:800, color }}>{value}</span>
    {sub && <span style={{ fontSize:12, color:'var(--text-3)' }}>{sub}</span>}
  </div>
);
export const SectionHeader = ({ title, sub, action }) => (
  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:24, gap:16, flexWrap:'wrap' }}>
    <div>
      <h1 style={{ fontSize:22, fontWeight:800, marginBottom:2 }}>{title}</h1>
      {sub && <p style={{ fontSize:14, color:'var(--text-2)', margin:0 }}>{sub}</p>}
    </div>
    {action}
  </div>
);
