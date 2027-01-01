import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

const ROLES = ['ADMIN', 'HR', 'MANAGER', 'EMPLOYEE'];

export default function UsersRolesPage() {
  const { user: currentUser } = useAuth();
  const { notify } = useAppBus();
  const [users, setUsers] = useState([]);

  const load = () => api.get('/auth/users').then(setUsers).catch((e) => notify(e.message, 'error'));
  useEffect(() => { load(); }, []);

  const handleRoleChange = async (id, role) => {
    try {
      await api.patch(`/auth/users/${id}/role`, { role });
      notify(`Updated role to ${role}`, 'success');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await api.patch(`/auth/users/${u.id}/status`, { active: !u.active });
      notify(`User ${u.username} ${!u.active ? 'activated' : 'deactivated'}`, 'info');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Users & Role Authorization</h2>
          <p>Admin-only panel to manage RBAC permissions and account access.</p>
        </div>
        <span className="badge badge-indigo" style={{ padding: '6px 12px' }}>
          <ShieldCheck size={14} style={{ marginRight: 5 }} /> ADMIN ACCESS
        </span>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Username</th>
                <th>Role (RBAC)</th>
                <th>Status</th>
                <th>Account Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.fullName}</strong>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{u.email}</div>
                  </td>
                  <td><code>{u.username}</code></td>
                  <td>
                    <select
                      className="form-control"
                      style={{ width: 150 }}
                      value={u.role}
                      disabled={u.id === currentUser?.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    >
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${u.active ? 'badge-green' : 'badge-red'}`}>
                      {u.active ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-success'}`}
                      disabled={u.id === currentUser?.id}
                      onClick={() => handleToggleActive(u)}
                    >
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
