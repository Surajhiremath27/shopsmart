import { Link, useNavigate } from 'react-router-dom';
import { Heart, Scale, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const navigate = useNavigate();

  const isWishlisted = wishlistIds.includes(String(product._id));

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product._id);
  };

  return (
    <div className="card product-card">
      <Link to={`/products/${product._id}`} className="product-card-img-wrap">
        <img src={product.image} alt={product.productName} loading="lazy" />
        <span className="product-card-category">{product.category}</span>
        <button
          type="button"
          className={`icon-btn product-card-wishlist ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={handleWishlist}
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <Heart size={16} fill={isWishlisted ? '#e11d48' : 'none'} />
        </button>
      </Link>

      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>
        <Link to={`/products/${product._id}`} className="product-title">
          {product.productName}
        </Link>

        <div className="product-price-row">
          <div>
            <span className="price-label">Starting from</span>
            <span className="price-starting">
              {product.startingPrice ? formatINR(product.startingPrice) : 'No Offers Yet'}
            </span>
          </div>
          <span className="seller-count-pill">
            <Store size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {product.sellerCount || 0} {product.sellerCount === 1 ? 'Seller' : 'Sellers'}
          </span>
        </div>

        <div className="product-card-actions">
          <Link to={`/compare/${product._id}`} className="btn btn-primary btn-sm">
            <Scale size={14} />
            Compare Prices
          </Link>
          <Link to={`/products/${product._id}`} className="btn btn-secondary btn-sm">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
