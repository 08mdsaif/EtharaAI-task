import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { FormField } from '../shared/UI';
const AuthLayout = ({ children, title, sub }) => (
  <div style={{
    minHeight:'100vh', background:'linear-gradient(135deg,#667eea 0%,#764ba2 100%)',
    display:'flex', alignItems:'center', justifyContent:'center', padding:20,
  }}>
    <div style={{ background:'#fff', borderRadius:20, padding:40, width:'100%', maxWidth:430, boxShadow:'var(--shadow-lg)' }} className="fade-up">
      <div style={{ textAlign:'center', marginBottom:32 }}>
        <div style={{ width:54, height:54, background:'linear-gradient(135deg,#6366f1,#8b5cf6)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', fontSize:26 }}>🚀</div>
        <h1 style={{ fontSize:26, fontWeight:800, color:'var(--slate-900)', marginBottom:4 }}>Ethara</h1>
        <p style={{ color:'var(--text-2)', fontSize:14 }}>{sub}</p>
      </div>
      {children}
    </div>
  </div>
);
export const LoginPage = () => {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [form, setF] = useState({ email:'admin@demo.com', password:'admin123' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(f => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setBusy(false); }
  };
  return (
    <AuthLayout sub="Sign in to your workspace">
      <form onSubmit={submit}>
        <FormField label="Email" required>
          <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="you@company.com" required />
        </FormField>
        <FormField label="Password" required>
          <input className="form-control" type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required />
        </FormField>
        <button className="btn btn-primary" type="submit" disabled={busy} style={{ width:'100%', justifyContent:'center', padding:'12px 0', fontSize:15, marginBottom:16 }}>
          {busy ? 'Signing in…' : 'Sign In →'}
        </button>
      </form>
      <p style={{ textAlign:'center', fontSize:14, color:'var(--text-2)' }}>
        No account? <Link to="/register">Create one</Link>
      </p>
      <div style={{ marginTop:20, padding:14, background:'var(--slate-50)', borderRadius:10, fontSize:12, color:'var(--text-2)', lineHeight:1.8 }}>
        <strong style={{ color:'var(--text-1)' }}>Demo credentials:</strong><br />
        Admin — admin@demo.com / admin123<br />
        Member — alice@demo.com / alice123
      </div>
    </AuthLayout>
  );
};
export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate     = useNavigate();
  const [form, setF]  = useState({ name:'', email:'', password:'', role:'member' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF(f => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be ≥ 6 chars'); return; }
    setBusy(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally { setBusy(false); }
  };
  return (
    <AuthLayout sub="Create your free account">
      <form onSubmit={submit}>
        <FormField label="Full Name" required>
          <input className="form-control" value={form.name} onChange={set('name')} placeholder="Jane Smith" required minLength={2} />
        </FormField>
        <FormField label="Email" required>
          <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" required />
        </FormField>
        <FormField label="Password" required>
          <input className="form-control" type="password" value={form.password} onChange={set('password')} placeholder="Min 6 characters" required minLength={6} />
        </FormField>
        <FormField label="Role">
          <select className="form-control" value={form.role} onChange={set('role')}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </FormField>
        <button className="btn btn-primary" type="submit" disabled={busy} style={{ width:'100%', justifyContent:'center', padding:'12px 0', fontSize:15, marginBottom:16 }}>
          {busy ? 'Creating…' : 'Create Account →'}
        </button>
      </form>
      <p style={{ textAlign:'center', fontSize:14, color:'var(--text-2)' }}>
        Have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
};
