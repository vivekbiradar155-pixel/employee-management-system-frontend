import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, Clock } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';

export default function AttendancePage() {
  const { hasRole } = useAuth();
  const { notify, broadcastChange } = useAppBus();
  const canViewAll = hasRole('ADMIN', 'HR', 'MANAGER');

  const [today, setToday] = useState(null);
  const [myLogs, setMyLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [workMode, setWorkMode] = useState('PRESENT');
  const [notes, setNotes] = useState('');
  const [tab, setTab] = useState('my');
  const [clock, setClock] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(id);
  }, []);

  const load = async () => {
    try {
      const [t, mine] = await Promise.all([
        api.get('/attendance/today').catch(() => null),
        api.get('/attendance/my'),
      ]);
      setToday(t);
      setMyLogs(mine);
      if (canViewAll) {
        const all = await api.get('/attendance');
        setAllLogs(all);
      }
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => { load(); }, [canViewAll]);

  const handleCheckIn = async () => {
    try {
      await api.post('/attendance/check-in', { status: workMode, notes });
      notify('Checked in successfully!', 'success');
      setNotes('');
      load();
      broadcastChange('ATTENDANCE_UPDATED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post('/attendance/check-out', { notes });
      notify('Checked out! Work hours recorded.', 'success');
      setNotes('');
      load();
      broadcastChange('ATTENDANCE_UPDATED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const rows = tab === 'all' ? allLogs : myLogs;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Attendance Tracker</h2>
          <p>Daily check-in, check-out, and work hour logs.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(135deg, #eef2ff 0%, #ffffff 100%)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4f46e5', fontWeight: 700, fontSize: 13 }}>
              <Clock size={16} /> LIVE LOCAL CLOCK
            </div>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 4 }}>{clock}</div>
            <div style={{ fontSize: 13.5, color: '#64748b' }}>
              {today
                ? `Checked in at ${today.checkIn}${today.checkOut ? ` · Checked out at ${today.checkOut} (${today.workHours}h)` : ' · Currently active'}`
                : 'You have not checked in today yet.'}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            {!today && (
              <select className="form-control" value={workMode} onChange={(e) => setWorkMode(e.target.value)} style={{ width: 140 }}>
                <option value="PRESENT">In Office</option>
                <option value="REMOTE">Remote / WFH</option>
              </select>
            )}
            <input
              className="form-control"
              style={{ width: 220 }}
              placeholder="Optional daily note..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {!today ? (
              <button className="btn btn-primary" onClick={handleCheckIn}><LogIn size={16} /> Check In</button>
            ) : !today.checkOut ? (
              <button className="btn btn-danger" onClick={handleCheckOut}><LogOut size={16} /> Check Out</button>
            ) : (
              <span className="badge badge-green" style={{ padding: '8px 14px', fontSize: 13 }}>Shift Completed</span>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tabs">
          <button className={`tab-btn ${tab === 'my' ? 'active' : ''}`} onClick={() => setTab('my')}>My Attendance ({myLogs.length})</button>
          {canViewAll && (
            <button className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All Employees ({allLogs.length})</button>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {tab === 'all' && <th>Employee</th>}
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Hours</th>
                <th>Mode</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  {tab === 'all' && <td><strong>{a.employeeName}</strong> ({a.employeeCode})</td>}
                  <td>{a.workDate}</td>
                  <td>{a.checkIn || '—'}</td>
                  <td>{a.checkOut || '—'}</td>
                  <td><strong>{a.workHours}h</strong></td>
                  <td><span className={`badge ${a.status === 'REMOTE' ? 'badge-sky' : 'badge-green'}`}>{a.status}</span></td>
                  <td style={{ color: '#64748b' }}>{a.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
