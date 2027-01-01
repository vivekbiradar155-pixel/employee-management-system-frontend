import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';
import Modal from '../components/Modal';

const EMPTY_FORM = {
  employeeCode: '', firstName: '', lastName: '', email: '', phone: '',
  jobTitle: '', departmentId: '', salary: '', hireDate: new Date().toISOString().slice(0, 10),
  employmentType: 'FULL_TIME', status: 'ACTIVE', location: 'Pune', skills: '',
};

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

export default function EmployeesPage() {
  const { hasRole } = useAuth();
  const { notify, broadcastChange } = useAppBus();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [departmentId, setDepartmentId] = useState(searchParams.get('departmentId') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setDepartmentId(searchParams.get('departmentId') || '');
  }, [searchParams]);

  useEffect(() => {
    if (location.state?.openAddModal && hasRole('ADMIN', 'HR')) {
      setEditingId(null);
      setForm(EMPTY_FORM);
      setModalOpen(true);
    }
  }, [location.state]);

  const loadData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('query', query.trim());
      if (departmentId) params.set('departmentId', departmentId);
      if (status && status !== 'ALL') params.set('status', status);

      const [emps, depts] = await Promise.all([
        api.get(`/employees?${params.toString()}`),
        api.get('/departments'),
      ]);
      setEmployees(emps);
      setDepartments(depts);
    } catch (err) {
      notify(err.message, 'error');
    }
  }, [query, departmentId, status, notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, departmentId: departments[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      employeeCode: emp.employeeCode || '',
      firstName: emp.firstName || '',
      lastName: emp.lastName || '',
      email: emp.email || '',
      phone: emp.phone || '',
      jobTitle: emp.jobTitle || '',
      departmentId: emp.departmentId || '',
      salary: emp.salary || '',
      hireDate: emp.hireDate || '',
      employmentType: emp.employmentType || 'FULL_TIME',
      status: emp.status || 'ACTIVE',
      location: emp.location || '',
      skills: emp.skills || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      departmentId: form.departmentId ? Number(form.departmentId) : null,
      salary: form.salary ? Number(form.salary) : 0,
    };
    try {
      if (editingId) {
        await api.put(`/employees/${editingId}`, payload);
        notify('Employee updated successfully', 'success');
      } else {
        await api.post('/employees', payload);
        notify('New employee added to directory', 'success');
      }
      setModalOpen(false);
      loadData();
      broadcastChange('EMPLOYEE_CHANGED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete ${emp.firstName} ${emp.lastName} (${emp.employeeCode})?`)) return;
    try {
      await api.del(`/employees/${emp.id}`);
      notify('Employee removed', 'info');
      loadData();
      broadcastChange('EMPLOYEE_CHANGED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const clearFilters = () => {
    setQuery('');
    setDepartmentId('');
    setStatus('ALL');
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Employee Directory</h2>
          <p>{employees.length} matching team member{employees.length !== 1 ? 's' : ''}</p>
        </div>
        {hasRole('ADMIN', 'HR') && (
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add Employee
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="topbar-search" style={{ flex: 1, minWidth: 220 }}>
            <Search size={16} color="#64748b" />
            <input
              placeholder="Search name, code, email, title, or skill..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select className="form-control" style={{ width: 200 }} value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select className="form-control" style={{ width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          {(query || departmentId || status !== 'ALL') && (
            <button className="btn btn-secondary btn-sm" onClick={clearFilters}>Reset</button>
          )}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Role & Dept</th>
                <th>Location</th>
                {hasRole('ADMIN', 'HR') && <th>Annual CTC</th>}
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar" style={{ width: 34, height: 34, fontSize: 12 }}>
                        {emp.firstName?.[0]}{emp.lastName?.[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{emp.firstName} {emp.lastName}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{emp.employeeCode} · {emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{emp.jobTitle}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{emp.departmentName}</div>
                  </td>
                  <td>{emp.location || '—'}</td>
                  {hasRole('ADMIN', 'HR') && <td style={{ fontWeight: 600 }}>{formatINR(emp.salary)}</td>}
                  <td>
                    <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-green' : emp.status === 'ON_LEAVE' ? 'badge-amber' : 'badge-slate'}`}>
                      {emp.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="icon-btn"
                        title="View Full Profile"
                        onClick={() => navigate(`/employees/${emp.id}`, { state: { fromDirectory: true } })}
                      >
                        <Eye size={15} />
                      </button>
                      {hasRole('ADMIN', 'HR', 'MANAGER') && (
                        <button className="icon-btn" title="Edit" onClick={() => openEdit(emp)}>
                          <Pencil size={15} />
                        </button>
                      )}
                      {hasRole('ADMIN') && (
                        <button className="icon-btn" title="Delete" onClick={() => handleDelete(emp)}>
                          <Trash2 size={15} color="#ef4444" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!employees.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: '#64748b' }}>
                    No employees matched your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Employee Record' : 'Add New Employee'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name *</label>
              <input className="form-control" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input className="form-control" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Job Title *</label>
              <input className="form-control" required value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Department</label>
              <select className="form-control" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                <option value="">Unassigned</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Annual Salary (INR)</label>
              <input type="number" className="form-control" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Hire Date</label>
              <input type="date" className="form-control" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_LEAVE">ON_LEAVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Skills (comma-separated)</label>
            <input className="form-control" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Java 17, Spring Boot, React, MySQL" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Create Employee'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
