import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('newest');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  useEffect(() => {
    api
      .get('/products/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category && category !== 'All') params.category = category;
    if (sort) params.sort = sort;

    api
      .get('/products', { params })
      .then((res) => {
        if (active) setProducts(res.data.products || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Failed to load products');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort]);

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    const nextParams = {};
    if (search.trim()) nextParams.search = search.trim();
    if (nextCat !== 'All') nextParams.category = nextCat;
    setSearchParams(nextParams);
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Browse Products</h1>
          <p>
            Search standardized products and compare offers across multiple sellers
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 48 }}>
        {/* Filter Toolbar */}
        <div className="filter-bar">
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search
              size={17}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: 38 }}
              placeholder="Search iPhone 16, Samsung Galaxy S25, HP Laptop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SlidersHorizontal size={16} color="#64748b" />
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 180 }}
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name} ({cat.productCount})
                </option>
              ))}
            </select>
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 185 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Sort: Recently Added</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="offers">Most Seller Offers</option>
          </select>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
          <button
            type="button"
            className={`tab-btn ${category === 'All' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('All')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={`tab-btn ${category === cat.name ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loader-wrap">
            <div className="spinner" />
            <span>Searching catalog...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="card card-padded" style={{ textAlign: 'center', padding: 48 }}>
            <h3>No products matched your filters</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
              Try clearing your search term or selecting another category.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={() => {
                setSearch('');
                handleCategoryChange('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-products">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
