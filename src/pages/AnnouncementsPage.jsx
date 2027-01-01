import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Megaphone } from 'lucide-react';
import { api } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import { useAppBus } from '../context/AppBusContext';
import Modal from '../components/Modal';

export default function AnnouncementsPage() {
  const { hasRole } = useAuth();
  const { notify, broadcastChange } = useAppBus();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'GENERAL', priority: 'NORMAL' });

  const load = () => api.get('/announcements').then(setItems).catch((e) => notify(e.message, 'error'));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', form);
      notify('Announcement published', 'success');
      setOpen(false);
      setForm({ title: '', content: '', category: 'GENERAL', priority: 'NORMAL' });
      load();
      broadcastChange('ANNOUNCEMENT_POSTED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await api.del(`/announcements/${id}`);
      notify('Announcement deleted', 'info');
      load();
      broadcastChange('ANNOUNCEMENT_DELETED');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Company Announcements</h2>
          <p>Stay aligned with HR updates, policy changes, and engineering news.</p>
        </div>
        {hasRole('ADMIN', 'HR', 'MANAGER') && (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Post Announcement
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((a) => (
          <div key={a.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Megaphone size={16} color="#4f46e5" />
                  <span className="badge badge-indigo">{a.category}</span>
                  {a.priority === 'HIGH' && <span className="badge badge-red">HIGH PRIORITY</span>}
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>{a.title}</h3>
                <p style={{ marginTop: 8, color: '#334155', lineHeight: 1.6 }}>{a.content}</p>
                <div style={{ marginTop: 12, fontSize: 12.5, color: '#64748b' }}>
                  Posted by <strong>{a.authorName}</strong> ({a.authorRole})
                </div>
              </div>
              {hasRole('ADMIN', 'HR') && (
                <button className="icon-btn" onClick={() => handleDelete(a.id)} title="Delete">
                  <Trash2 size={15} color="#ef4444" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} title="Publish Announcement" onClose={() => setOpen(false)}>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label>Title *</label>
            <input className="form-control" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Category</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="GENERAL">GENERAL</option>
                <option value="HR">HR</option>
                <option value="ENGINEERING">ENGINEERING</option>
                <option value="POLICY">POLICY</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="NORMAL">NORMAL</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Message *</label>
            <textarea className="form-control" rows={4} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Publish</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
