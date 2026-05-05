import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar, RoleBadge } from '../shared/UI';
const NAV = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard'  },
  { to: '/projects',  icon: '📁', label: 'Projects'   },
  { to: '/my-tasks',  icon: '✅', label: 'My Tasks'   },
  { to: '/users',     icon: '👥', label: 'Users', adminOnly: true },
];
const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <aside style={{
      width: 'var(--sidebar-w)', background: 'var(--surface)',
      borderRight: '1.5px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      flexShrink: 0,
    }}>
      <div style={{ padding: '22px 20px 16px', borderBottom: '1.5px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🚀</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.1 }}>Ethara</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--indigo)', textTransform: 'uppercase', letterSpacing: '1px' }}>Team Manager</div>
          </div>
        </div>
      </div>
      <nav style={{ flex: 1, padding: '12px 10px' }}>
        {NAV.filter(n => !n.adminOnly || user?.role === 'admin').map(n => (
          <NavLink key={n.to} to={n.to} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 14px', borderRadius: 'var(--radius)',
            fontSize: 14, fontWeight: 600, marginBottom: 2,
            textDecoration: 'none', transition: 'all .15s',
            background: isActive ? 'var(--indigo-light)' : 'transparent',
            color:      isActive ? 'var(--indigo)'       : 'var(--text-2)',
          })}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div style={{ padding: '14px 14px 18px', borderTop: '1.5px solid var(--border)' }}>
        <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, textDecoration: 'none', padding: '8px 6px', borderRadius: 'var(--radius)', transition: 'background .15s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--slate-50)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <Avatar user={user} size={38} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-1)' }}>{user?.name}</div>
            <div style={{ marginTop: 3 }}><RoleBadge role={user?.role} /></div>
          </div>
        </NavLink>
        <button
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', fontSize: 13 }}
          onClick={() => { logout(); navigate('/login'); }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
};
export const AppShell = ({ children }) => (
  <div className="app-shell">
    <Sidebar />
    <main className="main-content">{children}</main>
  </div>
);
