import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, MapPin, Pencil, Trash2, ArrowRight } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';
import Modal from '../components/Modal';

const EMPTY = { name: '', code: '', description: '', location: '', budget: '', managerName: '' };

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

export default function DepartmentsPage() {
  const { hasRole } = useAuth();
  const { notify, broadcastChange } = useAppBus();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => {
    api.get('/departments').then(setDepartments).catch((err) => notify(err.message, 'error'));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { ...form, budget: form.budget ? Number(form.budget) : 0 };
    try {
      if (editingId) {
        await api.put(`/departments/${editingId}`, payload);
        notify('Department updated', 'success');
      } else {
        await api.post('/departments', payload);
        notify('Department created', 'success');
      }
      setModalOpen(false);
      load();
      broadcastChange('DEPT_CHANGED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await api.del(`/departments/${dept.id}`);
      notify('Department deleted', 'info');
      load();
      broadcastChange('DEPT_CHANGED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Departments</h2>
          <p>Organizational structure, budgets, and team distribution.</p>
        </div>
        {hasRole('ADMIN', 'HR') && (
          <button className="btn btn-primary" onClick={() => { setEditingId(null); setForm(EMPTY); setModalOpen(true); }}>
            <Plus size={16} /> New Department
          </button>
        )}
      </div>

      <div className="grid-3">
        {departments.map((d) => (
          <div key={d.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-indigo">{d.code}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {hasRole('ADMIN', 'HR') && (
                    <button className="icon-btn" onClick={() => { setEditingId(d.id); setForm(d); setModalOpen(true); }}>
                      <Pencil size={14} />
                    </button>
                  )}
                  {hasRole('ADMIN') && (
                    <button className="icon-btn" onClick={() => handleDelete(d)}>
                      <Trash2 size={14} color="#ef4444" />
                    </button>
                  )}
                </div>
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginTop: 10 }}>{d.name}</h3>
              <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>{d.description || 'No description provided.'}</p>

              <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: '#475569' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Users size={14} /> Head: <strong>{d.managerName || 'TBA'}</strong></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {d.location || 'Main Office'}</div>
                {hasRole('ADMIN', 'HR') && <div>Budget: <strong>{formatINR(d.budget)}</strong></div>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{d.employeeCount} Member{d.employeeCount !== 1 ? 's' : ''}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/employees?departmentId=${d.id}`)}>
                View Team <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} title={editingId ? 'Edit Department' : 'Create Department'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-group">
              <label>Department Name *</label>
              <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Code *</label>
              <input className="form-control" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. ENG" />
            </div>
            <div className="form-group">
              <label>Department Head</label>
              <input className="form-control" value={form.managerName || ''} onChange={(e) => setForm({ ...form, managerName: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input className="form-control" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Annual Budget (INR)</label>
            <input type="number" className="form-control" value={form.budget || ''} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-control" rows={3} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Department</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
