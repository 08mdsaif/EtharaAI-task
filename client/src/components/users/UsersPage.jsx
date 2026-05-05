import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner, Avatar, RoleBadge, SectionHeader, EmptyState } from '../shared/UI';
export const UsersPage = () => {
  const { user: me } = useAuth();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  useEffect(() => {
    authAPI.users()
      .then(r => setUsers(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);
  if (me?.role !== 'admin') return (
    <div style={{ textAlign:'center', padding:'80px 20px' }}>
      <div style={{ fontSize:52, marginBottom:16 }}>🔒</div>
      <h2 style={{ fontSize:20, fontWeight:800, marginBottom:8 }}>Admin Access Required</h2>
      <p style={{ color:'var(--text-2)' }}>Only admins can view user management.</p>
    </div>
  );
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );
  const adminCount  = users.filter(u => u.role === 'admin').length;
  const memberCount = users.filter(u => u.role === 'member').length;
  return (
    <div>
      <SectionHeader title="User Management" sub={`${users.length} registered users · ${adminCount} admin${adminCount!==1?'s':''} · ${memberCount} member${memberCount!==1?'s':''}`} />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:14, marginBottom:24 }}>
        {[
          { label:'Total Users',  value:users.length,  icon:'👥', color:'var(--indigo)' },
          { label:'Admins',       value:adminCount,    icon:'⚡', color:'#8b5cf6'       },
          { label:'Members',      value:memberCount,   icon:'👤', color:'var(--blue)'   },
        ].map(s => (
          <div key={s.label} className="card" style={{ display:'flex', alignItems:'center', gap:14 }}>
            <span style={{ fontSize:28 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize:26, fontWeight:800, color:s.color, lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:12, color:'var(--text-2)', marginTop:2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      <input
        className="form-control"
        placeholder="🔍 Search by name or email…"
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ maxWidth:340, marginBottom:18 }}
      />
      {loading ? <Spinner center /> : filtered.length === 0 ? (
        <EmptyState icon="👤" title="No users found" />
      ) : (
        <div style={{ background:'var(--surface)', border:'1.5px solid var(--border)', borderRadius:'var(--radius-lg)', overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 220px 100px 130px', padding:'11px 20px', background:'var(--slate-50)', fontSize:12, fontWeight:700, color:'var(--text-2)', gap:10, borderBottom:'1.5px solid var(--border)' }}>
            <span>USER</span><span>EMAIL</span><span>ROLE</span><span>JOINED</span>
          </div>
          {filtered.map(u => (
            <div key={u._id} style={{ display:'grid', gridTemplateColumns:'1fr 220px 100px 130px', padding:'14px 20px', borderTop:'1px solid var(--border)', alignItems:'center', gap:10, background: u._id === me._id ? 'var(--indigo-light)' : 'transparent' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <Avatar user={u} size={40} />
                <div>
                  <div style={{ fontSize:14, fontWeight:700 }}>
                    {u.name} {u._id === me._id && <span style={{ fontSize:11, color:'var(--indigo)', fontWeight:700 }}>(You)</span>}
                  </div>
                </div>
              </div>
              <span style={{ fontSize:13, color:'var(--text-2)' }}>{u.email}</span>
              <RoleBadge role={u.role} />
              <span style={{ fontSize:12, color:'var(--text-2)' }}>{u.createdAt ? format(new Date(u.createdAt),'MMM d, yyyy') : '—'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
