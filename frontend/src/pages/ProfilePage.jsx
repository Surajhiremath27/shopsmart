import { useState } from 'react';
import { User, Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    storeName: user?.storeName || '',
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUserState(data.user);
      setStatus({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>User Profile</h1>
          <p>View and update your account details</p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 720, paddingBottom: 56 }}>
        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'var(--gradient-brand)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <User size={28} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{user?.name}</h2>
              <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                  {user?.role}
                </span>
                {user?.role === 'seller' && (
                  <span
                    className={`badge ${
                      user.sellerStatus === 'approved' ? 'badge-success' : 'badge-warning'
                    }`}
                  >
                    Seller: {user.sellerStatus}
                  </span>
                )}
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Member since {formatDate(user?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {status.text && (
            <div className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}>
              {status.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={user?.email || ''} disabled />
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>

            {user?.role === 'seller' && (
              <div className="form-group">
                <label className="form-label">Store Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.storeName}
                  onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))}
                  required
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
