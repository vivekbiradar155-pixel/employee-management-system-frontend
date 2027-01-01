import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { notify } = useAppBus();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register(form);
      notify(`Account created! Welcome, ${user.fullName}`, 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-panel" style={{ minHeight: '100vh' }}>
      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div className="brand-logo">PH</div>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>Create Account</h2>
            <p style={{ fontSize: 13, color: '#64748b' }}>Registers with default EMPLOYEE role</p>
          </div>
        </div>

        {error && (
          <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" required value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Vivek Patil" />
          </div>
          <div className="form-group">
            <label>Username</label>
            <input className="form-control" required value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="e.g. vivek" />
          </div>
          <div className="form-group">
            <label>Work Email</label>
            <input type="email" className="form-control" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="vivek@ems.local" />
          </div>
          <div className="form-group">
            <label>Password (min 6 chars)</label>
            <input type="password" className="form-control" required minLength={6} value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>

          <button className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            <UserPlus size={16} /> {loading ? 'Creating...' : 'Register & Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13.5, color: '#64748b', marginTop: 18 }}>
          Already have an account? <Link to="/login" style={{ color: '#4f46e5', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
