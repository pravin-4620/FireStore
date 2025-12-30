import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SellerContext } from '../../../context/SellerContext';
import '../../Auth.css';

const SellerRegister = () => {
  const [formData, setFormData] = useState({
    storeName: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    businessType: 'individual',
    gstNumber: '',
    panNumber: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { register } = useContext(SellerContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.storeName || !formData.email || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const data = await register(formData);

      if (data.requireOTP || data.otpSent) {
        navigate('/seller/verify-otp', {
          state: {
            email: formData.email,
            purpose: 'seller_registration',
            tempToken: data.tempToken
          }
        });
        return;
      }

      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{
        background: 'linear-gradient(135deg, #0071e3 0%, #0051c3 100%)',
        padding: '16px 24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '600', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔥 FIRE STORE
          </h1>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '14px' }}>Seller Portal</span>
          </div>
        </div>
      </div>
      <div className="auth-container">
        <div className="auth-card" style={{ maxWidth: '720px' }}>
          <h2>Seller Create Account</h2>
          <p style={{ color: '#86868b', marginBottom: '16px', fontSize: '14px' }}>
            Set up your seller profile to start listing products
          </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="storeName">Store Name *</label>
            <input
              id="storeName"
              type="text"
              name="storeName"
              value={formData.storeName}
              onChange={handleChange}
              placeholder="Your store name"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                id="firstName"
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Your first name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                id="lastName"
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Your last name"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@email.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10-digit phone number"
                autoComplete="tel"
                pattern="[0-9]{10}"
              />
              <small>10-digit mobile number</small>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                minLength="6"
                autoComplete="new-password"
              />
              <small>At least 6 characters</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                required
                minLength="6"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="businessType">Business Type</label>
              <select
                id="businessType"
                name="businessType"
                value={formData.businessType}
                onChange={handleChange}
              >
                <option value="individual">Individual</option>
                <option value="partnership">Partnership</option>
                <option value="pvt_ltd">Pvt Ltd</option>
                <option value="llp">LLP</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="gstNumber">GST Number</label>
              <input
                id="gstNumber"
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                placeholder="15-digit GST number"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="panNumber">PAN Number</label>
            <input
              id="panNumber"
              type="text"
              name="panNumber"
              value={formData.panNumber}
              onChange={handleChange}
              placeholder="10-digit PAN"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating account...' : 'Register Store'}
          </button>
        </form>

        <div className="auth-footer">
          Already have a seller account? <Link to="/seller/login">Sign in</Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default SellerRegister;
