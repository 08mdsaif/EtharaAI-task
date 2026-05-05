import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { LoginPage, RegisterPage } from './components/auth/AuthPages';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { ProjectsPage } from './components/projects/ProjectsPage';
import { ProjectDetailPage } from './components/projects/ProjectDetailPage';
import { MyTasksPage } from './components/tasks/MyTasksPage';
import { UsersPage } from './components/users/UsersPage';
import { ProfilePage } from './components/users/ProfilePage';
import { Spinner } from './components/shared/UI';
import './styles/global.css';
const Guard = ({ pub, children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh' }}>
      <Spinner />
    </div>
  );
  if (pub)  return user ? <Navigate to="/dashboard" replace /> : children;
  return user ? children : <Navigate to="/login" replace />;
};
const Page = ({ C }) => <AppShell><C /></AppShell>;
const AppRoutes = () => (
  <Routes>
    <Route path="/login"    element={<Guard pub><LoginPage /></Guard>} />
    <Route path="/register" element={<Guard pub><RegisterPage /></Guard>} />
    <Route path="/dashboard"    element={<Guard><Page C={DashboardPage} /></Guard>} />
    <Route path="/projects"     element={<Guard><Page C={ProjectsPage} /></Guard>} />
    <Route path="/projects/:id" element={<Guard><Page C={ProjectDetailPage} /></Guard>} />
    <Route path="/my-tasks"     element={<Guard><Page C={MyTasksPage} /></Guard>} />
    <Route path="/users"        element={<Guard><Page C={UsersPage} /></Guard>} />
    <Route path="/profile"      element={<Guard><Page C={ProfilePage} /></Guard>} />
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              fontSize: 14, borderRadius: 10, padding: '10px 16px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
