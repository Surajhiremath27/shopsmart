import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Store, Trash2, Check, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatINR, getAvailabilityClass } from '../utils/formatters';

export default function SellerDashboard() {
  const { user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ price: '', availability: 'Available', productUrl: '' });

  // Modals: 'existing' (attach offer to existing standardized product) | 'new' (create new product + offer)
  const [modalMode, setModalMode] = useState(null);

  const [existingOfferForm, setExistingOfferForm] = useState({
    productId: '',
    price: '',
    availability: 'Available',
    productUrl: '',
  });

  const [newProductForm, setNewProductForm] = useState({
    productName: '',
    brand: '',
    category: 'Mobiles',
    description: '',
    image: '',
    specKey1: 'Storage',
    specVal1: '',
    specKey2: 'Warranty',
    specVal2: '',
    price: '',
    availability: 'Available',
    productUrl: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [myRes, prodRes, catRes] = await Promise.all([
        api.get('/offers/my'),
        api.get('/products'),
        api.get('/products/categories'),
      ]);
      const myOffers = myRes.data.offers || [];
      const allProds = prodRes.data.products || [];
      const cats = catRes.data.categories || [];
      setOffers(myOffers);
      setCatalogProducts(allProds);
      setCategories(cats);
      if (cats.length > 0) {
        setNewProductForm((p) => ({ ...p, category: cats[0].name }));
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to load seller data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isApproved = user?.role === 'admin' || user?.sellerStatus === 'approved';

  const startEdit = (offer) => {
    setEditingId(offer._id);
    setEditForm({
      price: offer.price,
      availability: offer.availability,
      productUrl: offer.productUrl || '',
    });
  };

  const handleSaveEdit = async (offerId) => {
    setFeedback({ type: '', text: '' });
    try {
      const { data } = await api.put(`/offers/${offerId}`, {
        price: Number(editForm.price),
        availability: editForm.availability,
        productUrl: editForm.productUrl,
      });
      setEditingId(null);
      setFeedback({
        type: 'success',
        text: data.priceHistoryRecorded
          ? 'Listing updated and new price point recorded in Price History!'
          : 'Listing updated successfully.',
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    }
  };

  const handleDeleteOffer = async (offerId) => {
    if (!window.confirm('Remove this product listing from your store?')) return;
    try {
      await api.delete(`/offers/${offerId}`);
      setFeedback({ type: 'success', text: 'Listing deleted successfully.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleAddExistingOffer = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/offers', {
        productId: existingOfferForm.productId,
        price: Number(existingOfferForm.price),
        availability: existingOfferForm.availability,
        productUrl: existingOfferForm.productUrl,
      });
      setModalMode(null);
      setExistingOfferForm({ productId: '', price: '', availability: 'Available', productUrl: '' });
      setFeedback({ type: 'success', text: 'Offer added to standardized product!' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to add offer' });
    }
  };

  const handleCreateNewProduct = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    const specifications = {};
    if (newProductForm.specKey1 && newProductForm.specVal1) {
      specifications[newProductForm.specKey1.trim()] = newProductForm.specVal1.trim();
    }
    if (newProductForm.specKey2 && newProductForm.specVal2) {
      specifications[newProductForm.specKey2.trim()] = newProductForm.specVal2.trim();
    }

    try {
      await api.post('/products', {
        productName: newProductForm.productName,
        brand: newProductForm.brand,
        category: newProductForm.category,
        description: newProductForm.description,
        image: newProductForm.image,
        specifications,
        price: Number(newProductForm.price),
        availability: newProductForm.availability,
        productUrl: newProductForm.productUrl,
      });
      setModalMode(null);
      setFeedback({ type: 'success', text: 'New standardized product and seller offer published!' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to create product' });
    }
  };

  // Products this seller hasn't listed an offer for yet
  const listedProductIds = new Set(offers.map((o) => String(o.productId?._id)));
  const availableToOffer = catalogProducts.filter((p) => !listedProductIds.has(String(p._id)));

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Loading seller dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1>
              <Store size={26} style={{ verticalAlign: 'middle', marginRight: 10, color: 'var(--primary)' }} />
              {user?.storeName || user?.name} — Seller Dashboard
            </h1>
            <p>Manually manage product prices, availability, and standardized catalog listings</p>
          </div>

          {isApproved && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setExistingOfferForm({
                    productId: availableToOffer[0]?._id || '',
                    price: '',
                    availability: 'Available',
                    productUrl: '',
                  });
                  setModalMode('existing');
                }}
                disabled={availableToOffer.length === 0}
              >
                <Plus size={16} /> Add Offer to Existing Product
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalMode('new')}
              >
                <Plus size={16} /> Add New Product
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        {!isApproved && (
          <div className={`alert ${user?.sellerStatus === 'rejected' ? 'alert-error' : 'alert-warning'}`}>
            <strong>
              Seller Status: {user?.sellerStatus?.toUpperCase()}
            </strong>{' '}
            —{' '}
            {user?.sellerStatus === 'rejected'
              ? 'Your seller application was rejected by the admin.'
              : 'Your seller account is awaiting admin approval before you can publish or edit product listings.'}
          </div>
        )}

        {feedback.text && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {feedback.text}
          </div>
        )}

        <div className="grid-stats">
          <div className="card stat-card">
            <div>
              <div className="stat-label">Active Listings</div>
              <div className="stat-value">{offers.length}</div>
              <div className="stat-sub">Products you currently sell</div>
            </div>
          </div>
          <div className="card stat-card">
            <div>
              <div className="stat-label">In Stock</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                {offers.filter((o) => o.availability === 'Available').length}
              </div>
              <div className="stat-sub">Available to customers</div>
            </div>
          </div>
          <div className="card stat-card">
            <div>
              <div className="stat-label">Catalog Opportunities</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>
                {availableToOffer.length}
              </div>
              <div className="stat-sub">Existing products you can quote</div>
            </div>
          </div>
        </div>

        {/* Seller Listings Table */}
        <div className="card card-padded">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
            Your Listed Products & Offers
          </h2>

          {offers.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              You haven&apos;t listed any products yet. Add an offer to an existing standardized
              product or create a new product above.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Your Price (₹)</th>
                    <th>Availability</th>
                    <th>Last Updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((offer) => {
                    const isEditing = editingId === offer._id;
                    const p = offer.productId;
                    return (
                      <tr key={offer._id}>
                        <td>
                          {p ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <img
                                src={p.image}
                                alt={p.productName}
                                style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover' }}
                              />
                              <div>
                                <Link to={`/compare/${p._id}`} style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                  {p.productName}
                                </Link>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  {p.brand}
                                </div>
                              </div>
                            </div>
                          ) : (
                            'Product Removed'
                          )}
                        </td>
                        <td>{p?.category || '—'}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              min="1"
                              className="form-control"
                              style={{ width: 130 }}
                              value={editForm.price}
                              onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))}
                            />
                          ) : (
                            <strong style={{ fontSize: '1.02rem' }}>{formatINR(offer.price)}</strong>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <select
                              className="form-control"
                              style={{ width: 150 }}
                              value={editForm.availability}
                              onChange={(e) =>
                                setEditForm((f) => ({ ...f, availability: e.target.value }))
                              }
                            >
                              <option value="Available">Available</option>
                              <option value="Limited Stock">Limited Stock</option>
                              <option value="Out of Stock">Out of Stock</option>
                            </select>
                          ) : (
                            <span className={`badge ${getAvailabilityClass(offer.availability)}`}>
                              {offer.availability}
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(offer.updatedAt)}
                        </td>
                        <td>
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => handleSaveEdit(offer._id)}
                              >
                                <Check size={14} /> Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEditingId(null)}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => startEdit(offer)}
                                disabled={!isApproved}
                              >
                                <Edit3 size={14} /> Update
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDeleteOffer(offer._id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Add Offer to Existing Standardized Product */}
      {modalMode === 'existing' && (
        <div className="modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Add Offer to Existing Product</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              Attach your store&apos;s price to a standardized product so customers can compare sellers side-by-side.
            </p>
            <form onSubmit={handleAddExistingOffer}>
              <div className="form-group">
                <label className="form-label">Select Standardized Product</label>
                <select
                  className="form-control"
                  value={existingOfferForm.productId}
                  onChange={(e) =>
                    setExistingOfferForm((f) => ({ ...f, productId: e.target.value }))
                  }
                  required
                >
                  {availableToOffer.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.productName} ({p.brand} • {p.category})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Your Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="e.g. 64500"
                    value={existingOfferForm.price}
                    onChange={(e) =>
                      setExistingOfferForm((f) => ({ ...f, price: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Availability</label>
                  <select
                    className="form-control"
                    value={existingOfferForm.availability}
                    onChange={(e) =>
                      setExistingOfferForm((f) => ({ ...f, availability: e.target.value }))
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Limited Stock">Limited Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Store Product Link (Optional)</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://yourstore.example.com/product"
                  value={existingOfferForm.productUrl}
                  onChange={(e) =>
                    setExistingOfferForm((f) => ({ ...f, productUrl: e.target.value }))
                  }
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create New Standardized Product + Offer */}
      {modalMode === 'new' && (
        <div className="modal-backdrop" onClick={() => setModalMode(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 6 }}>Add New Product & Initial Price</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              Creates a standardized catalog product so other sellers can also compare prices against yours.
            </p>
            <form onSubmit={handleCreateNewProduct}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. OnePlus 13R 5G"
                    value={newProductForm.productName}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, productName: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. OnePlus"
                    value={newProductForm.brand}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, brand: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={newProductForm.category}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, category: e.target.value }))
                    }
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Product Image URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/..."
                    value={newProductForm.image}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, image: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-control"
                  placeholder="Describe key features of this product..."
                  value={newProductForm.description}
                  onChange={(e) =>
                    setNewProductForm((f) => ({ ...f, description: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Spec 1 ({newProductForm.specKey1})</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 256 GB"
                    value={newProductForm.specVal1}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, specVal1: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Spec 2 ({newProductForm.specKey2})</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 1 Year Official"
                    value={newProductForm.specVal2}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, specVal2: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Your Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="e.g. 42999"
                    value={newProductForm.price}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, price: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Availability</label>
                  <select
                    className="form-control"
                    value={newProductForm.availability}
                    onChange={(e) =>
                      setNewProductForm((f) => ({ ...f, availability: e.target.value }))
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Limited Stock">Limited Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create & Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
