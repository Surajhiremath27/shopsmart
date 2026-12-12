import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, Scale, ShoppingBag } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatINR } from '../utils/formatters';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [wishRes, histRes] = await Promise.all([
          api.get('/wishlist'),
          api.get('/compare/history/my'),
        ]);
        setWishlist(wishRes.data.products || []);
        setHistory(histRes.data.history || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Loading customer dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Welcome, {user?.name}</h1>
          <p>Your personal price comparison hub, saved wishlist, and comparison history</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        <div className="grid-stats">
          <div className="card stat-card">
            <div>
              <div className="stat-label">Saved Wishlist Items</div>
              <div className="stat-value">{wishlist.length}</div>
              <Link to="/wishlist" style={{ fontSize: '0.84rem', color: 'var(--primary)' }}>
                View & Compare Wishlist →
              </Link>
            </div>
            <Heart size={24} color="#e11d48" />
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Products Compared</div>
              <div className="stat-value">{history.length}</div>
              <div className="stat-sub">Recent comparison activity</div>
            </div>
            <Scale size={24} color="var(--primary)" />
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Explore Catalog</div>
              <div className="stat-value" style={{ fontSize: '1.15rem', marginTop: 8 }}>
                <Link to="/products" className="btn btn-primary btn-sm">
                  <ShoppingBag size={15} /> Browse Products
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Comparison History */}
        <div className="card card-padded" style={{ marginBottom: 28 }}>
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={20} color="var(--primary)" />
                Your Comparison History
              </h2>
              <p className="section-subtitle">
                Products you recently compared across multiple sellers
              </p>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              You haven&apos;t compared any products yet. Open any product&apos;s Price Comparison
              page to track it here!
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Best Price</th>
                    <th>Sellers</th>
                    <th>Compared On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) =>
                    item.product ? (
                      <tr key={item._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img
                              src={item.product.image}
                              alt={item.product.productName}
                              style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
                            />
                            <div>
                              <div style={{ fontWeight: 700 }}>{item.product.productName}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                {item.product.brand}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{item.product.category}</td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                          {item.product.startingPrice
                            ? formatINR(item.product.startingPrice)
                            : 'N/A'}
                        </td>
                        <td>{item.product.sellerCount} Sellers</td>
                        <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(item.comparedAt)}
                        </td>
                        <td>
                          <Link
                            to={`/compare/${item.product._id}`}
                            className="btn btn-outline btn-sm"
                          >
                            Compare Again
                          </Link>
                        </td>
                      </tr>
                    ) : null
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Wishlist Preview */}
        <div className="card card-padded">
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Saved in Wishlist</h2>
              <p className="section-subtitle">Quick access to your tracked products</p>
            </div>
            <Link to="/wishlist" className="btn btn-secondary btn-sm">
              Open Full Wishlist
            </Link>
          </div>

          {wishlist.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              Your wishlist is empty. Save products while browsing to compare them side-by-side!
            </div>
          ) : (
            <div className="grid-products">
              {wishlist.slice(0, 4).map((p) => (
                <div key={p._id} className="card card-padded">
                  <div className="product-brand">{p.brand}</div>
                  <div style={{ fontWeight: 700, marginTop: 4 }}>{p.productName}</div>
                  <div style={{ marginTop: 8, fontWeight: 800, color: 'var(--success)' }}>
                    {p.startingPrice ? formatINR(p.startingPrice) : 'No Offers'}
                  </div>
                  <Link
                    to={`/compare/${p._id}`}
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 12, width: '100%' }}
                  >
                    Compare Prices
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
