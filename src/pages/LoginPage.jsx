import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Users, CalendarCheck, Building2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

const DEMO_ACCOUNTS = [
  { role: 'ADMIN', username: 'admin', label: 'Aarav Kulkarni', desc: 'Full system & user admin' },
  { role: 'HR', username: 'hr', label: 'Priya Deshmukh', desc: 'Employees, depts & leaves' },
  { role: 'MANAGER', username: 'manager', label: 'Rohan Verma', desc: 'Team updates & approvals' },
  { role: 'EMPLOYEE', username: 'employee', label: 'Sneha Patil', desc: 'Self-service & attendance' },
];

export default function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const { notify, syncGlobalBadges } = useAppBus();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(username, password);
      notify(`Welcome back, ${user.fullName} (${user.role})`, 'success');
      syncGlobalBadges();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const pickDemo = (acc) => {
    setUsername(acc.username);
    setPassword('Password@123');
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-logo">PH</div>
            <span style={{ fontSize: 20, fontWeight: 700 }}>PulseHR EMS</span>
          </div>
          <h1>Modern Employee Management, Built for Scale.</h1>
          <p>
            Full-stack local architecture powered by React, Spring Boot 4.2, Spring Security 7 JWT RBAC, and MySQL 8.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 36, maxWidth: 480 }}>
            <div style={{ background: 'rgba(255,255,255,0.08)', padding: 16, borderRadius: 12 }}>
              <ShieldCheck size={20} color="#818cf8" />
              <div style={{ fontWeight: 600, marginTop: 8 }}>JWT AuthN & RBAC</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Admin, HR, Manager & Employee</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', padding: 16, borderRadius: 12 }}>
              <Users size={20} color="#38bdf8" />
              <div style={{ fontWeight: 600, marginTop: 8 }}>Directory & Profiles</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Search, filter & drill-down</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', padding: 16, borderRadius: 12 }}>
              <CalendarCheck size={20} color="#34d399" />
              <div style={{ fontWeight: 600, marginTop: 8 }}>Leaves & Attendance</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Live check-in & approval queue</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.08)', padding: 16, borderRadius: 12 }}>
              <Building2 size={20} color="#fbbf24" />
              <div style={{ fontWeight: 600, marginTop: 8 }}>Multi-Page Sync</div>
              <div style={{ fontSize: 12.5, color: '#94a3b8' }}>Shared badges & route handoffs</div>
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: '#94a3b8' }}>
          Backend: http://localhost:8181 · MySQL 8 (ems_db)
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Sign in to PulseHR</h2>
          <p style={{ fontSize: 14, color: '#64748b', marginBottom: 22 }}>
            Use your credentials or click a demo role below.
          </p>

          {error && (
            <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 14, border: '1px solid #fecaca' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Username or Email</label>
              <input
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or admin@ems.local"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <button className="btn btn-primary" style={{ width: '100%', marginTop: 6, padding: 11 }} disabled={submitting}>
              {submitting ? 'Signing in...' : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Quick-Fill Demo Roles (Password: Password@123)
            </div>
            <div className="demo-roles">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.role} type="button" className="demo-role-btn" onClick={() => pickDemo(acc)}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#4f46e5' }}>{acc.role}</div>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{acc.label}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{acc.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: 13.5, color: '#64748b', marginTop: 20 }}>
            New team member? <Link to="/register" style={{ color: '#4f46e5', fontWeight: 600 }}>Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
