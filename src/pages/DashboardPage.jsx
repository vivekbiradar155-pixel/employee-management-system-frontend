import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Building2, CalendarClock, IndianRupee, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

export default function DashboardPage() {
  const { user, hasRole } = useAuth();
  const { refreshTick, notify, broadcastChange } = useAppBus();
  const [summary, setSummary] = useState(null);
  const [todayAtt, setTodayAtt] = useState(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [sum, att] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/attendance/today').catch(() => null),
      ]);
      setSummary(sum);
      setTodayAtt(att);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, [refreshTick]);

  const handleQuickLeaveAction = async (leaveId, status) => {
    try {
      await api.patch(`/leaves/${leaveId}/review`, { status, reviewComment: `Quick ${status.toLowerCase()} from Dashboard` });
      notify(`Leave request ${status.toLowerCase()}`, 'success');
      broadcastChange('LEAVE_UPDATED', { leaveId, status });
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (!summary) {
    return <div className="card">Loading dashboard analytics...</div>;
  }

  const maxDeptCount = Math.max(1, ...summary.departmentBreakdown.map((d) => d.count));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Good day, {user?.fullName}</h2>
          <p>Here is the live overview of your organization across all departments.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => navigate('/attendance')}>
            <Clock size={16} /> {todayAtt ? (todayAtt.checkOut ? 'Checked Out' : 'Checked In') : 'Mark Attendance'}
          </button>
          {hasRole('ADMIN', 'HR') && (
            <button className="btn btn-primary" onClick={() => navigate('/employees', { state: { openAddModal: true } })}>
              + Add Employee
            </button>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => navigate('/employees')} style={{ cursor: 'pointer' }}>
          <div>
            <div className="kpi-label">Total Employees</div>
            <div className="kpi-value">{summary.totalEmployees}</div>
            <div className="kpi-sub">{summary.activeEmployees} active · {summary.onLeaveEmployees} on leave</div>
          </div>
          <div className="kpi-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}><Users size={22} /></div>
        </div>

        <div className="kpi-card" onClick={() => navigate('/departments')} style={{ cursor: 'pointer' }}>
          <div>
            <div className="kpi-label">Departments</div>
            <div className="kpi-value">{summary.totalDepartments}</div>
            <div className="kpi-sub">Active business units</div>
          </div>
          <div className="kpi-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}><Building2 size={22} /></div>
        </div>

        <div className="kpi-card" onClick={() => navigate('/leaves')} style={{ cursor: 'pointer' }}>
          <div>
            <div className="kpi-label">Pending Leaves</div>
            <div className="kpi-value">{summary.pendingLeaves}</div>
            <div className="kpi-sub">Awaiting manager/HR review</div>
          </div>
          <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}><CalendarClock size={22} /></div>
        </div>

        {hasRole('ADMIN', 'HR') ? (
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Annual Payroll</div>
              <div className="kpi-value" style={{ fontSize: 22 }}>{formatINR(summary.totalPayroll)}</div>
              <div className="kpi-sub">Across {summary.totalEmployees} staff</div>
            </div>
            <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><IndianRupee size={22} /></div>
          </div>
        ) : (
          <div className="kpi-card" onClick={() => navigate('/attendance')} style={{ cursor: 'pointer' }}>
            <div>
              <div className="kpi-label">Today's Check-Ins</div>
              <div className="kpi-value">{summary.todayAttendanceCount}</div>
              <div className="kpi-sub">Logged in today</div>
            </div>
            <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}><CheckCircle2 size={22} /></div>
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Headcount by Department</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/departments')}>
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          {summary.departmentBreakdown.map((dept) => (
            <div
              key={dept.id}
              className="bar-row"
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/employees?departmentId=${dept.id}`)}
              title="Click to filter Employees by this department"
            >
              <div className="bar-label">{dept.name}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(dept.count / maxDeptCount) * 100}%` }} />
              </div>
              <div style={{ width: 32, textAlign: 'right', fontSize: 13, fontWeight: 700 }}>{dept.count}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Recent Announcements</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/announcements')}>
              Noticeboard <ArrowUpRight size={14} />
            </button>
          </div>
          {summary.recentAnnouncements.map((a) => (
            <div key={a.id} style={{ padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>{a.title}</strong>
                <span className={`badge ${a.priority === 'HIGH' ? 'badge-red' : 'badge-sky'}`}>{a.category}</span>
              </div>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{a.content.slice(0, 120)}...</p>
            </div>
          ))}
        </div>
      </div>

      {hasRole('ADMIN', 'HR', 'MANAGER') && summary.pendingLeaveList.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Pending Leave Approvals (Quick Action)</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/leaves')}>Open Queue</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {summary.pendingLeaveList.map((lr) => (
                  <tr key={lr.id}>
                    <td>
                      <strong style={{ cursor: 'pointer', color: '#4f46e5' }} onClick={() => navigate(`/employees/${lr.employeeId}`)}>
                        {lr.employeeName}
                      </strong>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{lr.departmentName}</div>
                    </td>
                    <td><span className="badge badge-indigo">{lr.leaveType}</span></td>
                    <td>{lr.startDate} → {lr.endDate} ({lr.days}d)</td>
                    <td>{lr.reason}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleQuickLeaveAction(lr.id, 'APPROVED')}>Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleQuickLeaveAction(lr.id, 'REJECTED')}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
