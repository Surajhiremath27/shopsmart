import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Scale,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, wishlistIds } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'seller'
      ? '/seller/dashboard'
      : '/customer/dashboard';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className={`navbar ${menuOpen ? 'open' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <div className="brand-text">
            Shop<span>Smart</span>
          </div>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/products" className="nav-link" onClick={() => setMenuOpen(false)}>
            Categories
          </NavLink>
          <NavLink to="/compare" className="nav-link" onClick={() => setMenuOpen(false)}>
            <Scale size={15} />
            Compare Products
          </NavLink>
          <NavLink to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>
            About
          </NavLink>
          <NavLink to="/contact" className="nav-link" onClick={() => setMenuOpen(false)}>
            Contact
          </NavLink>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              {user.role === 'customer' && (
                <Link
                  to="/wishlist"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  <Heart size={15} />
                  Wishlist ({wishlistIds.length})
                </Link>
              )}
              <Link
                to={dashboardPath}
                className="btn btn-secondary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <Link
                to="/profile"
                className="btn btn-outline btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                <User size={15} />
                {user.name.split(' ')[0]}
              </Link>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout} title="Logout">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-secondary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
