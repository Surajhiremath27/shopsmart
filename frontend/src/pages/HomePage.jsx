import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  Home as HomeIcon,
  Cable,
  Gamepad2,
  Tag,
  TrendingUp,
  BadgePercent,
  LineChart,
  Store,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

const CATEGORY_ICONS = {
  Smartphone,
  Laptop,
  Headphones,
  Shirt,
  Home: HomeIcon,
  Cable,
  Gamepad2,
  Tag,
};

const QUICK_SEARCHES = ['iPhone 16', 'Samsung Galaxy S25', 'HP Pavilion', 'Sony', 'boAt'];

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products'),
        ]);
        const allProducts = prodRes.data.products || [];
        setCategories(catRes.data.categories || []);
        setTrending(allProducts.filter((p) => p.isTrending).slice(0, 4));
        setRecent(allProducts.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-pill">
            <Sparkles size={15} />
            Smart Multi-Seller Price Intelligence
          </div>
          <h1>
            Compare Smart. <span>Shop Better.</span>
          </h1>
          <p>
            Find the best prices across multiple sellers and make smarter buying decisions.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <div className="hero-search-input-wrap">
              <Search size={20} color="#64748b" />
              <input
                type="text"
                placeholder="Search by product name, brand, or category (e.g. Samsung Galaxy S25)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              Compare Prices
            </button>
          </form>

          <div className="hero-quick-tags">
            <span>Popular searches:</span>
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                className="quick-tag"
                onClick={() => navigate(`/products?search=${encodeURIComponent(term)}`)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="section" style={{ paddingBottom: 16 }}>
        <div className="container">
          <div className="grid-stats" style={{ marginBottom: 0 }}>
            <div className="card card-padded">
              <div className="category-icon-box" style={{ marginBottom: 14 }}>
                <Store size={22} />
              </div>
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>
                Same Product, Multiple Sellers
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Compare verified offers for the exact same standardized product side by side.
              </p>
            </div>
            <div className="card card-padded">
              <div className="category-icon-box" style={{ marginBottom: 14 }}>
                <BadgePercent size={22} />
              </div>
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>Best Price Finder</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Automatically ranks offers lowest-to-highest and highlights the BEST PRICE seller.
              </p>
            </div>
            <div className="card card-padded">
              <div className="category-icon-box" style={{ marginBottom: 14 }}>
                <LineChart size={22} />
              </div>
              <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>Interactive Price History</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Track how seller prices change over time with clear visual charts before buying.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Popular Categories</h2>
              <p className="section-subtitle">
                Explore standardized products across every major shopping category
              </p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm">
              View All Products <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid-categories">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.icon] || Tag;
              return (
                <Link
                  key={cat._id}
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="card category-card"
                >
                  <div className="category-icon-box">
                    <Icon size={22} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{cat.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingUp size={24} color="var(--primary)" />
                Trending Products
              </h2>
              <p className="section-subtitle">
                Most compared products with active multi-seller competition
              </p>
            </div>
            <Link to="/compare" className="btn btn-outline btn-sm">
              Open Price Comparator
            </Link>
          </div>

          {loading ? (
            <div className="loader-wrap">
              <div className="spinner" />
              <span>Loading trending products...</span>
            </div>
          ) : (
            <div className="grid-products">
              {trending.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Recently Added Products</h2>
              <p className="section-subtitle">
                Latest catalog additions ready for price comparison
              </p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm">
              Browse Full Catalog <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid-products">
            {recent.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
