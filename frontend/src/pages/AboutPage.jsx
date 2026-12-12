import { Link } from 'react-router-dom';
import { Award, LineChart, ShieldCheck, Store } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>About ShopSmart</h1>
          <p>
            Helping shoppers compare prices transparently across multiple verified sellers
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        <div className="card card-padded" style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: '1.35rem', marginBottom: 10 }}>Our Mission</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 820 }}>
            ShopSmart is a smart product price comparison platform built to eliminate guesswork when
            shopping online. Instead of creating duplicate listings for every merchant, ShopSmart
            connects multiple seller offers to a single standardized product record — making it
            effortless to spot the cheapest available seller and track price trends over time.
          </p>
        </div>

        <div className="grid-stats">
          <div className="card card-padded">
            <Store size={28} color="var(--primary)" style={{ marginBottom: 12 }} />
            <h3>1. Same Product, Multiple Sellers</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 6 }}>
              Verified sellers manually enter and update their pricing on standardized products,
              keeping catalog data clean and accurate.
            </p>
          </div>
          <div className="card card-padded">
            <Award size={28} color="var(--success)" style={{ marginBottom: 12 }} />
            <h3>2. Best Price Finder</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 6 }}>
              Our comparison engine automatically sorts sellers lowest-to-highest, calculates
              average price and savings, and highlights the cheapest seller with a BEST PRICE badge.
            </p>
          </div>
          <div className="card card-padded">
            <LineChart size={28} color="var(--accent)" style={{ marginBottom: 12 }} />
            <h3>3. Price History Tracking</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 6 }}>
              Every time a seller updates a listing price, ShopSmart logs a timestamped snapshot so
              buyers can visualize historical price trends before purchasing.
            </p>
          </div>
          <div className="card card-padded">
            <ShieldCheck size={28} color="var(--primary)" style={{ marginBottom: 12 }} />
            <h3>Role-Based Ecosystem</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 6 }}>
              Dedicated experiences for Customers, Sellers, and Platform Admins ensure clean
              moderation and trustworthy listings.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link to="/products" className="btn btn-primary btn-lg">
            Start Comparing Products
          </Link>
        </div>
      </div>
    </div>
  );
}
