import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

export default function WishlistPage() {
  const { loadWishlistIds } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleRemove = async (productId) => {
    await api.delete(`/wishlist/${productId}`);
    await loadWishlistIds();
    await fetchWishlist();
  };

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Loading your saved wishlist...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>
            <Heart size={26} color="#e11d48" style={{ verticalAlign: 'middle', marginRight: 10 }} />
            Your Wishlist
          </h1>
          <p>Save favorite products and compare them side-by-side</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        {products.length === 0 ? (
          <div className="card card-padded" style={{ textAlign: 'center', padding: 48 }}>
            <h3>Your wishlist is empty</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
              Save products while browsing so you can track and compare their best seller prices.
            </p>
            <Link to="/products" className="btn btn-primary" style={{ marginTop: 18 }}>
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="grid-products" style={{ marginBottom: 36 }}>
              {products.map((p) => (
                <div key={p._id} className="card product-card">
                  <div className="product-card-img-wrap">
                    <img src={p.image} alt={p.productName} />
                    <span className="product-card-category">{p.category}</span>
                  </div>
                  <div className="product-card-body">
                    <span className="product-brand">{p.brand}</span>
                    <Link to={`/products/${p._id}`} className="product-title">
                      {p.productName}
                    </Link>
                    <div className="product-price-row">
                      <div>
                        <span className="price-label">Best Price</span>
                        <span className="price-starting">
                          {p.startingPrice ? formatINR(p.startingPrice) : 'N/A'}
                        </span>
                      </div>
                      <span className="seller-count-pill">{p.sellerCount} Sellers</span>
                    </div>
                    <div className="product-card-actions">
                      <Link to={`/compare/${p._id}`} className="btn btn-primary btn-sm">
                        <Scale size={14} /> Compare
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRemove(p._id)}
                        title="Remove from Wishlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Side-by-Side Comparison of Saved Wishlist Products */}
            <div className="card card-padded">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 6 }}>
                Compare Saved Products Side-by-Side
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                Overview of cheapest price, highest price, savings potential, and top seller across your wishlist
              </p>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Cheapest Price</th>
                      <th>Highest Price</th>
                      <th>Savings</th>
                      <th>Best Seller</th>
                      <th>Compare</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td style={{ fontWeight: 700 }}>{p.productName}</td>
                        <td>{p.category}</td>
                        <td style={{ fontWeight: 800, color: 'var(--success)' }}>
                          {p.startingPrice ? formatINR(p.startingPrice) : 'N/A'}
                        </td>
                        <td>{p.highestPrice ? formatINR(p.highestPrice) : 'N/A'}</td>
                        <td>
                          {p.priceDifference > 0 ? (
                            <span className="badge badge-success">
                              Save {formatINR(p.priceDifference)}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>{p.bestSellerName || '—'}</td>
                        <td>
                          <Link to={`/compare/${p._id}`} className="btn btn-outline btn-sm">
                            Open Chart
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
