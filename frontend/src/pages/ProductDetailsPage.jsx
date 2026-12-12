import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Heart, Scale, Store } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatINR, getAvailabilityClass } from '../utils/formatters';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch((err) => setError(err.response?.data?.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Loading product details...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Product not found'}</div>
        <Link to="/products" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Products
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistIds.includes(String(product._id));
  const specEntries = Object.entries(product.specifications || {});

  const handleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <div className="container section">
      <div style={{ marginBottom: 20 }}>
        <Link to="/products" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} /> Back to Catalog
        </Link>
      </div>

      <div className="split-layout">
        <div className="product-gallery-box">
          <img src={product.image} alt={product.productName} />
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span className="badge badge-accent">{product.category}</span>
            <button
              type="button"
              className={`btn btn-sm ${isWishlisted ? 'btn-danger' : 'btn-secondary'}`}
              onClick={handleWishlist}
            >
              <Heart size={15} fill={isWishlisted ? '#fff' : 'none'} />
              {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          <div className="product-brand" style={{ marginTop: 14 }}>
            {product.brand}
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 4 }}>
            {product.productName}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>{product.description}</p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 18,
              alignItems: 'center',
              padding: 18,
              background: 'var(--surface)',
              borderRadius: 12,
              border: '1px solid var(--border)',
              marginTop: 20,
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Best Price Found</div>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--success)' }}>
                {product.startingPrice ? formatINR(product.startingPrice) : 'No Offers'}
              </div>
              {product.bestSellerName && (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  by <strong>{product.bestSellerName}</strong>
                </div>
              )}
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to={`/compare/${product._id}`} className="btn btn-primary btn-lg">
                <Scale size={18} />
                Full Price Comparison & History
              </Link>
            </div>
          </div>

          {/* Specifications */}
          {specEntries.length > 0 && (
            <div style={{ marginTop: 26 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Specifications</h2>
              <div className="specs-grid">
                {specEntries.map(([key, val]) => (
                  <div key={key} className="spec-item">
                    <div className="spec-key">{key}</div>
                    <div className="spec-val">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Seller Offers Snapshot */}
      <div className="card card-padded" style={{ marginTop: 28 }}>
        <div className="section-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
              Seller Offers ({product.offers?.length || 0})
            </h2>
            <p className="section-subtitle">
              Sorted automatically from lowest price to highest price
            </p>
          </div>
          <Link to={`/compare/${product._id}`} className="btn btn-outline btn-sm">
            View Price History Chart
          </Link>
        </div>

        {product.offers?.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Highlight</th>
                </tr>
              </thead>
              <tbody>
                {product.offers.map((offer) => (
                  <tr key={offer._id} className={offer.isBestPrice ? 'best-offer-row' : ''}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                        <Store size={16} color="var(--primary)" />
                        {offer.sellerId?.storeName || offer.sellerId?.name || 'Verified Seller'}
                      </div>
                    </td>
                    <td style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                      {formatINR(offer.price)}
                    </td>
                    <td>
                      <span className={`badge ${getAvailabilityClass(offer.availability)}`}>
                        {offer.availability}
                      </span>
                    </td>
                    <td>
                      {offer.isBestPrice ? (
                        <span className="badge badge-best-price">
                          <Award size={13} /> BEST PRICE
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                          +{formatINR(offer.price - product.startingPrice)} above best
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            No seller offers have been listed for this product yet.
          </div>
        )}
      </div>
    </div>
  );
}
