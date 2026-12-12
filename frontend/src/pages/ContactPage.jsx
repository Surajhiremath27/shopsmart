import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import api from '../api/client';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const { data } = await api.post('/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Questions about seller onboarding, pricing accuracy, or feedback? Reach out anytime.</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 56 }}>
        <div className="split-layout">
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 16 }}>Get in Touch</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div className="category-icon-box" style={{ width: 42, height: 42 }}>
                  <Mail size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>Email Support</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    support@shopsmart.com
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div className="category-icon-box" style={{ width: 42, height: 42 }}>
                  <Phone size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>Phone</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    +91 80 4567 8900
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div className="category-icon-box" style={{ width: 42, height: 42 }}>
                  <MapPin size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>Campus / HQ</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Bengaluru, Karnataka, India
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card card-padded">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 16 }}>Send a Message</h2>

            {status.text && (
              <div className={`alert ${status.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                {status.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="How can we help?"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  rows={5}
                  className="form-control"
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={16} />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
