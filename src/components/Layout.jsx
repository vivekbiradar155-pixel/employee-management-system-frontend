import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, CalendarCheck, Clock,
  Megaphone, ShieldCheck, UserCircle, LogOut, Menu, Search, Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';
import ToastContainer from './ToastContainer';

export default function Layout() {
  const { user, logout, hasRole } = useAuth();
  const { pendingLeaveCount, recentAnnouncements, notify } = useAppBus();
  const [collapsed, setCollapsed] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    navigate(`/employees?q=${encodeURIComponent(quickSearch.trim())}`);
    setQuickSearch('');
  };

  const handleLogout = () => {
    logout();
    notify('Signed out successfully', 'info');
    navigate('/login');
  };

  const menuItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Workspace' },
    { to: '/employees', label: 'Employees', icon: Users, section: 'Workspace' },
    { to: '/departments', label: 'Departments', icon: Building2, section: 'Workspace' },
    {
      to: '/leaves',
      label: 'Leave Management',
      icon: CalendarCheck,
      section: 'Operations',
      badge: hasRole('ADMIN', 'HR', 'MANAGER') && pendingLeaveCount > 0 ? pendingLeaveCount : null,
    },
    { to: '/attendance', label: 'Attendance', icon: Clock, section: 'Operations' },
    { to: '/announcements', label: 'Announcements', icon: Megaphone, section: 'Operations' },
    ...(hasRole('ADMIN') ? [{ to: '/users', label: 'Users & Roles', icon: ShieldCheck, section: 'Administration' }] : []),
    { to: '/profile', label: 'My Profile', icon: UserCircle, section: 'Account' },
  ];

  const sections = ['Workspace', 'Operations', 'Administration', 'Account'];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">PH</div>
          {!collapsed && (
            <div className="brand-text">
              <h1>PulseHR</h1>
              <span>Enterprise EMS</span>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {sections.map((sec) => {
            const items = menuItems.filter((m) => m.section === sec);
            if (!items.length) return null;
            return (
              <div key={sec}>
                {!collapsed && <div className="nav-section-label">{sec}</div>}
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                      title={item.label}
                    >
                      <Icon size={18} />
                      {!collapsed && <span>{item.label}</span>}
                      {!collapsed && item.badge && <span className="nav-badge">{item.badge}</span>}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{initials}</div>
            {!collapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.fullName}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{user?.role}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className={`main-area ${collapsed ? 'expanded' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => setCollapsed((c) => !c)} title="Toggle sidebar">
              <Menu size={18} />
            </button>
            <form className="topbar-search" onSubmit={handleGlobalSearch}>
              <Search size={15} color="#64748b" />
              <input
                type="text"
                placeholder="Search employees across pages..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
            </form>
          </div>

          <div className="topbar-right">
            <span className="badge badge-indigo">{user?.role}</span>

            <div style={{ position: 'relative' }}>
              <button className="icon-btn" onClick={() => setNotifOpen((o) => !o)} title="Notifications">
                <Bell size={18} />
                {(pendingLeaveCount > 0 || recentAnnouncements.length > 0) && <span className="notif-dot" />}
              </button>

              {notifOpen && (
                <div className="dropdown-panel">
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, fontSize: 14 }}>
                    Notifications & Updates
                  </div>
                  <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                    {hasRole('ADMIN', 'HR', 'MANAGER') && pendingLeaveCount > 0 && (
                      <div
                        onClick={() => { setNotifOpen(false); navigate('/leaves'); }}
                        style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer', background: '#fffbeb' }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#92400e' }}>
                          {pendingLeaveCount} Pending Leave Request{pendingLeaveCount > 1 ? 's' : ''}
                        </div>
                        <div style={{ fontSize: 12, color: '#b45309' }}>Click to review in Leave Management</div>
                      </div>
                    )}
                    {recentAnnouncements.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        onClick={() => { setNotifOpen(false); navigate('/announcements'); }}
                        style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{a.title}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>By {a.authorName} · {a.category}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </header>

        <main className="page-content" key={location.pathname}>
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
