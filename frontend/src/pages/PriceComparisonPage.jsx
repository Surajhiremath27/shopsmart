import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  ArrowLeft,
  ExternalLink,
  Heart,
  Scale,
  Store,
  TrendingDown,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import PriceHistoryChart from '../components/PriceHistoryChart';
import { formatDateTime, formatINR, getAvailabilityClass } from '../utils/formatters';

export default function PriceComparisonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, toggleWishlist } = useAuth();

  const [allProducts, setAllProducts] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load product catalog for quick switching or /compare hub
  useEffect(() => {
    api
      .get('/products')
      .then((res) => setAllProducts(res.data.products || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setComparison(null);
      return;
    }

    setLoading(true);
    setError('');
    api
      .get(`/compare/${id}`)
      .then((res) => setComparison(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load comparison'))
      .finally(() => setLoading(false));
  }, [id]);

  // Hub view when user clicks "Compare Products" without a specific product ID
  if (!id) {
    return (
      <div>
        <div className="page-header">
          <div className="container">
            <h1>Price Comparison Center</h1>
            <p>
              Select any standardized product below to compare seller prices, spot the cheapest
              offer, and inspect price history
            </p>
          </div>
        </div>

        <div className="container" style={{ paddingBottom: 48 }}>
          <div className="grid-products">
            {allProducts.map((p) => (
              <div key={p._id} className="card product-card">
                <div className="product-card-img-wrap">
                  <img src={p.image} alt={p.productName} />
                  <span className="product-card-category">{p.category}</span>
                </div>
                <div className="product-card-body">
                  <span className="product-brand">{p.brand}</span>
                  <div className="product-title">{p.productName}</div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Best Price:{' '}
                    <strong style={{ color: 'var(--success)' }}>
                      {p.startingPrice ? formatINR(p.startingPrice) : 'N/A'}
                    </strong>{' '}
                    • {p.sellerCount} Sellers
                  </div>
                  {p.priceDifference > 0 && (
                    <div className="badge badge-success" style={{ width: 'fit-content' }}>
                      Save up to {formatINR(p.priceDifference)}
                    </div>
                  )}
                  <Link
                    to={`/compare/${p._id}`}
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 'auto' }}
                  >
                    <Scale size={14} /> Compare Sellers & History
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loader-wrap">
        <div className="spinner" />
        <span>Analyzing multi-seller offers and price history...</span>
      </div>
    );
  }

  if (error || !comparison) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Comparison data unavailable'}</div>
        <Link to="/compare" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Comparison Center
        </Link>
      </div>
    );
  }

  const { product, offers, stats, priceHistory } = comparison;
  const isWishlisted = wishlistIds.includes(String(product._id));

  return (
    <div>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <Link to="/products" className="btn btn-secondary btn-sm" style={{ marginBottom: 10 }}>
              <ArrowLeft size={14} /> All Products
            </Link>
            <h1>{product.productName} — Price Comparison</h1>
            <p>
              {product.brand} • {product.category} • Comparing {stats.sellerCount} seller offers
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 230 }}
              value={id}
              onChange={(e) => navigate(`/compare/${e.target.value}`)}
            >
              {allProducts.map((p) => (
                <option key={p._id} value={p._id}>
                  Switch: {p.productName}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`btn btn-sm ${isWishlisted ? 'btn-danger' : 'btn-outline'}`}
              onClick={() => (user ? toggleWishlist(product._id) : navigate('/login'))}
            >
              <Heart size={15} fill={isWishlisted ? '#fff' : 'none'} />
              {isWishlisted ? 'Wishlisted' : 'Save Product'}
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        {/* Product Overview + Stats */}
        <div className="split-layout" style={{ marginBottom: 28 }}>
          <div className="product-gallery-box">
            <img src={product.image} alt={product.productName} />
          </div>

          <div>
            <div className="grid-stats">
              <div className="card stat-card highlight">
                <div>
                  <div className="stat-label">Cheapest Price (Best Deal)</div>
                  <div className="stat-value" style={{ color: 'var(--success)' }}>
                    {stats.cheapestPrice ? formatINR(stats.cheapestPrice) : 'N/A'}
                  </div>
                  <div className="stat-sub">
                    {stats.bestSellerName ? `Seller: ${stats.bestSellerName}` : 'No offers'}
                  </div>
                </div>
                <Award size={26} color="var(--success)" />
              </div>

              <div className="card stat-card">
                <div>
                  <div className="stat-label">Highest Price</div>
                  <div className="stat-value">
                    {stats.highestPrice ? formatINR(stats.highestPrice) : 'N/A'}
                  </div>
                  <div className="stat-sub">Across listed sellers</div>
                </div>
              </div>

              <div className="card stat-card">
                <div>
                  <div className="stat-label">Average Price</div>
                  <div className="stat-value">
                    {stats.averagePrice ? formatINR(stats.averagePrice) : 'N/A'}
                  </div>
                  <div className="stat-sub">Market average on ShopSmart</div>
                </div>
              </div>

              <div className="card stat-card">
                <div>
                  <div className="stat-label">Price Difference</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>
                    {formatINR(stats.priceDifference)}
                  </div>
                  <div className="stat-sub">Potential max savings</div>
                </div>
                <TrendingDown size={24} color="var(--primary)" />
              </div>
            </div>

            <div className="card card-padded">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>
                Product Summary
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                {product.description}
              </p>
              <div style={{ marginTop: 14 }}>
                <Link to={`/products/${product._id}`} className="btn btn-secondary btn-sm">
                  View Full Specifications
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Seller Comparison Table */}
        <div className="card card-padded" style={{ marginBottom: 28 }}>
          <div className="section-header" style={{ marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                Seller Price Comparison Table
              </h2>
              <p className="section-subtitle">
                Sorted from lowest price to highest price — Best Price seller is highlighted
              </p>
            </div>
          </div>

          {offers.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              No seller offers are currently available for this product.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Seller Store</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th>Difference vs Best</th>
                    <th>Last Updated</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.map((offer, index) => {
                    const diff = offer.price - stats.cheapestPrice;
                    return (
                      <tr
                        key={offer._id}
                        className={offer.isBestPrice ? 'best-offer-row' : ''}
                      >
                        <td style={{ fontWeight: 700 }}>#{index + 1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Store size={17} color="var(--primary)" />
                            <div>
                              <div style={{ fontWeight: 700 }}>
                                {offer.sellerId?.storeName || offer.sellerId?.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {offer.sellerId?.phone || offer.sellerId?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                              {formatINR(offer.price)}
                            </span>
                            {offer.isBestPrice && (
                              <span className="badge badge-best-price">
                                <Award size={13} /> BEST PRICE
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${getAvailabilityClass(offer.availability)}`}>
                            {offer.availability}
                          </span>
                        </td>
                        <td>
                          {diff === 0 ? (
                            <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                              Lowest Offer
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>
                              +{formatINR(diff)}
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(offer.updatedAt)}
                        </td>
                        <td>
                          {offer.productUrl ? (
                            <a
                              href={offer.productUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-outline btn-sm"
                            >
                              Visit Store <ExternalLink size={13} />
                            </a>
                          ) : (
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              Direct Seller Listing
                            </span>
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

        {/* Interactive Price History Chart */}
        <div className="card card-padded">
          <PriceHistoryChart priceHistory={priceHistory} />
        </div>
      </div>
    </div>
  );
}
