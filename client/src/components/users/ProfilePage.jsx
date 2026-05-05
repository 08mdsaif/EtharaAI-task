import { useState } from 'react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Avatar, RoleBadge, FormField, SectionHeader } from '../shared/UI';
import { format } from 'date-fns';
export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setF] = useState({ name: user?.name || '', email: user?.email || '', bio: user?.bio || '' });
  const [pwForm, setPwF] = useState({ current: '', newPw: '', confirm: '' });
  const [busy, setBusy]  = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [tab, setTab] = useState('profile');
  const set   = k => e => setF(f  => ({ ...f,   [k]: e.target.value }));
  const setPw = k => e => setPwF(f => ({ ...f,   [k]: e.target.value }));
  const saveProfile = async e => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setBusy(true);
    try {
      const { data } = await authAPI.update({ name: form.name, email: form.email, bio: form.bio });
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally { setBusy(false); }
  };
  const savePassword = async e => {
    e.preventDefault();
    if (pwForm.newPw.length < 6) { toast.error('New password must be ≥ 6 chars'); return; }
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    setPwBusy(true);
    try {
      await authAPI.update({ password: pwForm.newPw });
      toast.success('Password changed!');
      setPwF({ current: '', newPw: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setPwBusy(false); }
  };
  if (!user) return null;
  return (
    <div className="fade-up" style={{ maxWidth: 640 }}>
      <SectionHeader title="My Profile" sub="Manage your account settings" />
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
        <Avatar user={user} size={72} />
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 4px' }}>{user.name}</h2>
          <p style={{ fontSize: 13, color: 'var(--text-2)', margin: '0 0 8px' }}>{user.email}</p>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <RoleBadge role={user.role} />
            {user.createdAt && (
              <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                Joined {format(new Date(user.createdAt), 'MMM d, yyyy')}
              </span>
            )}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', background: 'var(--slate-100)', borderRadius: 'var(--radius-sm)', padding: 4, marginBottom: 20, width: 'fit-content' }}>
        {[['profile', '👤 Profile'], ['password', '🔒 Password']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} style={{
            padding: '7px 20px', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', background: tab === v ? 'var(--surface)' : 'transparent',
            color: tab === v ? 'var(--indigo)' : 'var(--text-2)',
            boxShadow: tab === v ? 'var(--shadow-sm)' : 'none', transition: 'all .15s',
          }}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'profile' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Edit Profile</h3>
          <form onSubmit={saveProfile}>
            <FormField label="Full Name" required>
              <input className="form-control" value={form.name} onChange={set('name')} placeholder="Your full name" />
            </FormField>
            <FormField label="Email Address" required>
              <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="you@company.com" />
            </FormField>
            <FormField label="Bio">
              <textarea className="form-control" value={form.bio} onChange={set('bio')} placeholder="Tell your team a bit about yourself…" rows={3} />
            </FormField>
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
      {tab === 'password' && (
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Change Password</h3>
          <form onSubmit={savePassword}>
            <FormField label="New Password" required>
              <input className="form-control" type="password" value={pwForm.newPw} onChange={setPw('newPw')} placeholder="Min 6 characters" />
            </FormField>
            <FormField label="Confirm New Password" required>
              <input className="form-control" type="password" value={pwForm.confirm} onChange={setPw('confirm')} placeholder="Repeat new password" />
            </FormField>
            {pwForm.newPw && pwForm.confirm && pwForm.newPw !== pwForm.confirm && (
              <p style={{ color: 'var(--red)', fontSize: 12, marginBottom: 12 }}>⚠ Passwords do not match</p>
            )}
            <button className="btn btn-primary" type="submit" disabled={pwBusy || !pwForm.newPw || !pwForm.confirm}>
              {pwBusy ? 'Updating…' : 'Change Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
