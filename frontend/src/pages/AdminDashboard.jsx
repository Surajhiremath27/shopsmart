import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, Trash2, CheckCircle, XCircle, Plus, Activity } from 'lucide-react';
import api from '../api/client';
import { formatDateTime, formatINR } from '../utils/formatters';

export default function AdminDashboard() {
  const [tab, setTab] = useState('sellers');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activity, setActivity] = useState({ recentOffers: [], recentPriceChanges: [] });
  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, prodRes, catRes, actRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/products'),
        api.get('/products/categories'),
        api.get('/admin/activity'),
      ]);
      setStats(statsRes.data.stats || {});
      setUsers(usersRes.data.users || []);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
      setActivity(actRes.data || { recentOffers: [], recentPriceChanges: [] });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to load admin data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSellerStatus = async (userId, sellerStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/seller-status`, { sellerStatus });
      setFeedback({ type: 'success', text: `Seller marked as ${sellerStatus}.` });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleToggleActive = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/toggle-active`);
      setFeedback({ type: 'success', text: 'User account status updated.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user account permanently?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setFeedback({ type: 'success', text: 'User removed.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Remove this product and all associated seller offers?')) return;
    try {
      await api.delete(`/products/${productId}`);
      setFeedback({ type: 'success', text: 'Product removed from catalog.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleDeleteOffer = async (offerId) => {
    if (!window.confirm('Remove this seller offer?')) return;
    try {
      await api.delete(`/offers/${offerId}`);
      setFeedback({ type: 'success', text: 'Seller offer removed.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', newCat);
      setNewCat({ name: '', description: '' });
      setFeedback({ type: 'success', text: 'Category added.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to add category' });
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${catId}`);
      setFeedback({ type: 'success', text: 'Category deleted.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to delete category' });
    }
  };

  const sellers = users.filter((u) => u.role === 'seller');
  const customers = users.filter((u) => u.role === 'customer');

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Loading Admin Control Center...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>
            <ShieldCheck size={28} style={{ verticalAlign: 'middle', marginRight: 10, color: 'var(--primary)' }} />
            Admin Control Center
          </h1>
          <p>Manage seller approvals, user accounts, catalog moderation, categories, and activity</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        {feedback.text && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.text}
          </div>
        )}

        {/* Platform Statistics */}
        <div className="grid-stats">
          <div className="card stat-card">
            <div>
              <div className="stat-label">Registered Customers</div>
              <div className="stat-value">{stats.customers ?? 0}</div>
            </div>
          </div>
          <div className="card stat-card">
            <div>
              <div className="stat-label">Sellers ({stats.pendingSellers ?? 0} Pending)</div>
              <div className="stat-value">{stats.sellers ?? 0}</div>
            </div>
          </div>
          <div className="card stat-card">
            <div>
              <div className="stat-label">Products / Offers</div>
              <div className="stat-value">
                {stats.products ?? 0} / {stats.offers ?? 0}
              </div>
            </div>
          </div>
          <div className="card stat-card">
            <div>
              <div className="stat-label">Price History Records</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>
                {stats.priceUpdates ?? 0}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${tab === 'sellers' ? 'active' : ''}`}
            onClick={() => setTab('sellers')}
          >
            Sellers & Approvals ({sellers.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'customers' ? 'active' : ''}`}
            onClick={() => setTab('customers')}
          >
            Customers ({customers.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'products' ? 'active' : ''}`}
            onClick={() => setTab('products')}
          >
            Products & Moderation ({products.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'categories' ? 'active' : ''}`}
            onClick={() => setTab('categories')}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'activity' ? 'active' : ''}`}
            onClick={() => setTab('activity')}
          >
            Seller Activity Monitor
          </button>
        </div>

        {/* Tab 1: Sellers & Approvals */}
        {tab === 'sellers' && (
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Registered Sellers</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Store & Owner</th>
                    <th>Email / Phone</th>
                    <th>Approval Status</th>
                    <th>Account</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sellers.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{s.storeName || 'Unnamed Store'}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.name}</div>
                      </td>
                      <td>
                        <div>{s.email}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.phone}</div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            s.sellerStatus === 'approved'
                              ? 'badge-success'
                              : s.sellerStatus === 'rejected'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {s.sellerStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${s.isActive ? 'badge-primary' : 'badge-danger'}`}>
                          {s.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {s.sellerStatus !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleSellerStatus(s._id, 'approved')}
                            >
                              <CheckCircle size={14} /> Approve
                            </button>
                          )}
                          {s.sellerStatus !== 'rejected' && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleSellerStatus(s._id, 'rejected')}
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggleActive(s._id)}
                          >
                            {s.isActive ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(s._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Customers */}
        {tab === 'customers' && (
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Registered Customers</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 700 }}>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td>
                        <span className={`badge ${c.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {c.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(c.createdAt)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleToggleActive(c._id)}
                          >
                            {c.isActive ? 'Suspend' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteUser(c._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Products & Moderation */}
        {tab === 'products' && (
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>All Listed Products</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Starting Price</th>
                    <th>Seller Offers</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={p.image}
                            alt={p.productName}
                            style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{p.productName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.brand}</div>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td style={{ fontWeight: 700 }}>
                        {p.startingPrice ? formatINR(p.startingPrice) : 'No Offers'}
                      </td>
                      <td>{p.sellerCount} Sellers</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteProduct(p._id)}
                        >
                          <Trash2 size={14} /> Remove Product
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Categories */}
        {tab === 'categories' && (
          <div className="split-layout" style={{ gridTemplateColumns: '340px 1fr' }}>
            <div className="card card-padded">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Add Category</h2>
              <form onSubmit={handleAddCategory}>
                <div className="form-group">
                  <label className="form-label">Category Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Wearables"
                    value={newCat.name}
                    onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    placeholder="Short category description..."
                    value={newCat.description}
                    onChange={(e) => setNewCat((c) => ({ ...c, description: e.target.value }))}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <Plus size={16} /> Add Category
                </button>
              </form>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Existing Categories</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Products</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat._id}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{cat.name}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {cat.description}
                          </div>
                        </td>
                        <td>{cat.productCount}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteCategory(cat._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Seller Activity Monitor */}
        {tab === 'activity' && (
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={20} color="var(--primary)" />
              Recent Seller Offers & Price Updates
            </h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Seller</th>
                    <th>Product</th>
                    <th>Listed Price</th>
                    <th>Availability</th>
                    <th>Updated</th>
                    <th>Moderation</th>
                  </tr>
                </thead>
                <tbody>
                  {activity.recentOffers.map((o) => (
                    <tr key={o._id}>
                      <td style={{ fontWeight: 700 }}>
                        {o.sellerId?.storeName || o.sellerId?.name || 'Seller'}
                      </td>
                      <td>{o.productId?.productName || 'Deleted Product'}</td>
                      <td style={{ fontWeight: 700 }}>{formatINR(o.price)}</td>
                      <td>{o.availability}</td>
                      <td style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(o.updatedAt)}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteOffer(o._id)}
                        >
                          <Trash2 size={14} /> Remove Offer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
