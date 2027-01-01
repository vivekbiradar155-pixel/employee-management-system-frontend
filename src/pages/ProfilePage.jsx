import React, { useState } from 'react';
import { KeyRound, Shield } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

const PERMISSIONS = {
  ADMIN: ['Full Employee CRUD & Delete', 'Department CRUD & Budgets', 'Approve/Reject Leaves', 'Post/Delete Announcements', 'Manage Users & Roles'],
  HR: ['Create & Edit Employees', 'Create & Edit Departments', 'Approve/Reject Leaves', 'Post/Delete Announcements'],
  MANAGER: ['Edit Team Member Records', 'Approve/Reject Leaves', 'View Team Attendance', 'Post Announcements'],
  EMPLOYEE: ['View Directory & Departments', 'Apply for Leave', 'Daily Check-In / Check-Out', 'View Announcements'],
};

export default function ProfilePage() {
  const { user } = useAuth();
  const { notify } = useAppBus();
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', pwd);
      notify('Password updated successfully', 'success');
      setPwd({ currentPassword: '', newPassword: '' });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>My Profile & Security</h2>
          <p>Account identity, active RBAC permissions, and password management.</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <div className="avatar avatar-lg">{user?.fullName?.[0]}</div>
            <div>
              <h3>{user?.fullName}</h3>
              <div style={{ color: '#64748b', fontSize: 14 }}>{user?.email} · @{user?.username}</div>
              <span className="badge badge-indigo" style={{ marginTop: 6 }}>{user?.role}</span>
            </div>
          </div>

          <h4 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, marginBottom: 10 }}>
            <Shield size={16} color="#4f46e5" /> Active Role Permissions
          </h4>
          <ul style={{ paddingLeft: 20, color: '#334155', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(PERMISSIONS[user?.role] || []).map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>

        <div className="card">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, marginBottom: 16 }}>
            <KeyRound size={18} color="#4f46e5" /> Change Password
          </h3>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" className="form-control" required value={pwd.currentPassword}
                onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
            </div>
            <div className="form-group">
              <label>New Password (min 6 chars)</label>
              <input type="password" className="form-control" required minLength={6} value={pwd.newPassword}
                onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
