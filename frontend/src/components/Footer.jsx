import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ color: '#fff', marginBottom: 12 }}>
              <div className="brand-icon">
                <ShoppingBag size={18} />
              </div>
              <div>ShopSmart</div>
            </div>
            <p style={{ fontSize: '0.9rem', maxWidth: 340, color: '#94a3b8' }}>
              Compare prices of the same standardized product across multiple verified sellers,
              automatically spot the cheapest offer, and track price history over time.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/products">Browse Products</Link>
              <Link to="/compare">Compare Prices</Link>
              <Link to="/wishlist">Wishlist</Link>
            </div>
          </div>

          <div>
            <h4>Platform</h4>
            <div className="footer-links">
              <Link to="/login">Login</Link>
              <Link to="/register">Register as Customer / Seller</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact Support</Link>
            </div>
          </div>

          <div>
            <h4>Core Pillars</h4>
            <div className="footer-links" style={{ color: '#94a3b8' }}>
              <span>Same Product, Multiple Sellers</span>
              <span>Best Price Finder</span>
              <span>Interactive Price History</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ShopSmart — Smart Product Price Comparison Platform.</span>
          <span>Built with React, Node.js, Express & MongoDB</span>
        </div>
      </div>
    </footer>
  );
}
