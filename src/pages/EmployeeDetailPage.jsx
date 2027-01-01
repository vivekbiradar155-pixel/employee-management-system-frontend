import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Briefcase, Calendar, Building2 } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { notify } = useAppBus();

  const [emp, setEmp] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get(`/employees/${id}`),
      api.get(`/leaves/employee/${id}`),
      api.get(`/attendance/employee/${id}`),
    ])
      .then(([e, l, a]) => {
        setEmp(e);
        setLeaves(l);
        setAttendance(a);
      })
      .catch((err) => notify(err.message, 'error'));
  }, [id, notify]);

  if (!emp) return <div className="card">Loading employee profile...</div>;

  const skillList = (emp.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate('/employees')} style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back to Directory
      </button>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20, justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div className="avatar avatar-lg">{emp.firstName?.[0]}{emp.lastName?.[0]}</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 style={{ fontSize: 24 }}>{emp.firstName} {emp.lastName}</h2>
                <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-green' : 'badge-amber'}`}>{emp.status}</span>
              </div>
              <div style={{ color: '#64748b', fontSize: 15, marginTop: 2 }}>{emp.jobTitle} · {emp.employeeCode}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 10, fontSize: 13.5, color: '#475569' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={14} /> {emp.email}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={14} /> {emp.phone || 'N/A'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {emp.location || 'N/A'}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> {emp.departmentName}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={14} /> Joined {emp.hireDate}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Briefcase size={14} /> {emp.employmentType}</span>
              </div>
            </div>
          </div>

          {hasRole('ADMIN', 'HR') && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: '#64748b' }}>Annual Compensation</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#4f46e5' }}>{formatINR(emp.salary)}</div>
              {emp.managerName && <div style={{ fontSize: 12.5, color: '#64748b' }}>Reports to: {emp.managerName}</div>}
            </div>
          )}
        </div>

        {skillList.length > 0 && (
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #e2e8f0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {skillList.map((s) => (
              <span key={s} className="badge badge-indigo">{s}</span>
            ))}
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Leave History ({leaves.length})</h3>
          {leaves.length ? (
            <table>
              <thead>
                <tr><th>Type</th><th>Dates</th><th>Status</th></tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td>{l.leaveType}</td>
                    <td>{l.startDate} → {l.endDate} ({l.days}d)</td>
                    <td>
                      <span className={`badge ${l.status === 'APPROVED' ? 'badge-green' : l.status === 'REJECTED' ? 'badge-red' : 'badge-amber'}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: '#64748b', fontSize: 14 }}>No leave requests on record.</p>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Recent Attendance ({attendance.length})</h3>
          {attendance.length ? (
            <table>
              <thead>
                <tr><th>Date</th><th>In / Out</th><th>Hours</th><th>Status</th></tr>
              </thead>
              <tbody>
                {attendance.slice(0, 8).map((a) => (
                  <tr key={a.id}>
                    <td>{a.workDate}</td>
                    <td>{a.checkIn || '—'} / {a.checkOut || '—'}</td>
                    <td>{a.workHours}h</td>
                    <td><span className="badge badge-sky">{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ color: '#64748b', fontSize: 14 }}>No attendance logs yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
