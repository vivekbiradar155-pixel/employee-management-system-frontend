import React, { useEffect, useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';
import Modal from '../components/Modal';

export default function LeavesPage() {
  const { hasRole } = useAuth();
  const { notify, broadcastChange } = useAppBus();
  const canApprove = hasRole('ADMIN', 'HR', 'MANAGER');

  const [tab, setTab] = useState(canApprove ? 'all' : 'my');
  const [myLeaves, setMyLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });

  const load = async () => {
    try {
      const my = await api.get('/leaves/my');
      setMyLeaves(my);
      if (canApprove) {
        const all = await api.get('/leaves');
        setAllLeaves(all);
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => { load(); }, [canApprove]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leaves', form);
      notify('Leave request submitted', 'success');
      setModalOpen(false);
      setForm({ leaveType: 'ANNUAL', startDate: '', endDate: '', reason: '' });
      load();
      broadcastChange('LEAVE_APPLIED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleReview = async (id, status) => {
    const comment = window.prompt(`Optional comment for ${status}:`, status === 'APPROVED' ? 'Approved' : '');
    if (comment === null) return;
    try {
      await api.patch(`/leaves/${id}/review`, { status, reviewComment: comment });
      notify(`Leave request ${status.toLowerCase()}`, 'success');
      load();
      broadcastChange('LEAVE_REVIEWED', { id, status });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const rows = tab === 'all' ? allLeaves : myLeaves;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Leave Management</h2>
          <p>Apply for time off and manage team approval workflows.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Apply for Leave
        </button>
      </div>

      <div className="card">
        <div className="tabs">
          {canApprove && (
            <button className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
              Team Requests ({allLeaves.length})
            </button>
          )}
          <button className={`tab-btn ${tab === 'my' ? 'active' : ''}`} onClick={() => setTab('my')}>
            My Leaves ({myLeaves.length})
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {tab === 'all' && <th>Employee</th>}
                <th>Leave Type</th>
                <th>Duration</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Reviewer</th>
                {tab === 'all' && canApprove && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((lr) => (
                <tr key={lr.id}>
                  {tab === 'all' && (
                    <td>
                      <strong>{lr.employeeName}</strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{lr.departmentName}</div>
                    </td>
                  )}
                  <td><span className="badge badge-indigo">{lr.leaveType}</span></td>
                  <td>{lr.startDate} → {lr.endDate} <strong>({lr.days}d)</strong></td>
                  <td>{lr.reason}</td>
                  <td>
                    <span className={`badge ${lr.status === 'APPROVED' ? 'badge-green' : lr.status === 'REJECTED' ? 'badge-red' : 'badge-amber'}`}>
                      {lr.status}
                    </span>
                  </td>
                  <td>
                    {lr.reviewedBy ? (
                      <div>
                        <div style={{ fontSize: 13 }}>{lr.reviewedBy}</div>
                        {lr.reviewComment && <div style={{ fontSize: 11.5, color: '#64748b' }}>{lr.reviewComment}</div>}
                      </div>
                    ) : '—'}
                  </td>
                  {tab === 'all' && canApprove && (
                    <td>
                      {lr.status === 'PENDING' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-success btn-sm" onClick={() => handleReview(lr.id, 'APPROVED')}><Check size={14} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReview(lr.id, 'REJECTED')}><X size={14} /></button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>Reviewed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {!rows.length && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#64748b' }}>No leave requests found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title="Apply for Leave" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleApply}>
          <div className="form-group">
            <label>Leave Type</label>
            <select className="form-control" value={form.leaveType} onChange={(e) => setForm({ ...form, leaveType: e.target.value })}>
              <option value="ANNUAL">Annual Leave</option>
              <option value="SICK">Sick Leave</option>
              <option value="CASUAL">Casual Leave</option>
              <option value="UNPAID">Unpaid Leave</option>
            </select>
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Start Date *</label>
              <input type="date" className="form-control" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>End Date *</label>
              <input type="date" className="form-control" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Reason *</label>
            <textarea className="form-control" rows={3} required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Brief reason for your leave..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
