import React, { useContext } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, AlertTriangle, Package, GitPullRequest, Users, PieChart, LogOut } from 'lucide-react';

export const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, hasRole } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !hasRole(roles)) return <Navigate to="/" replace />; // fallback if no permission

  return children;
};

export const Layout = () => {
  const { user, logout, hasRole } = useContext(AuthContext);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Viewer'] },
    { path: '/disasters', label: 'Disasters', icon: AlertTriangle, roles: ['Admin'] },
    { path: '/resources', label: 'Resources', icon: Package, roles: ['Admin'] },
    { path: '/requests', label: 'Requests', icon: GitPullRequest, roles: ['Admin'] },
    { path: '/volunteers', label: 'Volunteers', icon: Users, roles: ['Admin', 'Volunteer'] },
    { path: '/analytics', label: 'Analytics', icon: PieChart, roles: ['Admin', 'Viewer'] },
  ];

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="glass-panel" style={{ width: '250px', padding: '2rem', display: 'flex', flexDirection: 'column', borderRadius: 0, borderTop: 0, borderBottom: 0, borderLeft: 0 }}>
        <h2 style={{ color: 'var(--primary)', marginBottom: '2rem' }}>D-RAMS</h2>
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {navItems.filter(item => hasRole(item.roles)).map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', 
                  borderRadius: 'var(--radius-sm)', color: isActive ? 'white' : 'var(--text-muted)',
                  background: isActive ? 'var(--primary)' : 'transparent',
                  textDecoration: 'none', transition: 'var(--transition)'
                }}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--panel-border)' }}>
          <div style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
            Logged in as <strong style={{ color: 'white' }}>{user?.username}</strong>
          </div>
          <button className="btn btn-danger" style={{ width: '100%' }} onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};
