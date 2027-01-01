import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748b' }}>
        Loading workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="card" style={{ maxWidth: 520, margin: '60px auto', textAlign: 'center', padding: 36 }}>
        <ShieldAlert size={48} color="#ef4444" style={{ margin: '0 auto 14px' }} />
        <h2 style={{ marginBottom: 8 }}>Access Restricted</h2>
        <p style={{ color: '#64748b', marginBottom: 18 }}>
          Your current role (<strong>{user.role}</strong>) does not have authorization to open this page.
          Required role: <strong>{allowedRoles.join(' / ')}</strong>.
        </p>
        <NavigateButton />
      </div>
    );
  }

  return children;
}

function NavigateButton() {
  return (
    <a href="/dashboard" className="btn btn-primary">
      Return to Dashboard
    </a>
  );
}
