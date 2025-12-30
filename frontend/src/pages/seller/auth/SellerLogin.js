import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SellerContext } from '../../../context/SellerContext';
import '../../Auth.css';

const SellerLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useContext(SellerContext);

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
    
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const data = await login(formData.email, formData.password);

      if (data.requireOTP || data.otpSent) {
        navigate('/seller/verify-otp', {
          state: {
            email: formData.email,
            purpose: 'seller_login_verification',
            tempToken: data.tempToken
          }
        });
        return;
      }

      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
        <div className="auth-card">
          <h2>Seller Sign in</h2>
          <p style={{ color: '#86868b', marginBottom: '16px', fontSize: '14px' }}>
            Use your seller credentials to access the dashboard
          </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              minLength="6"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Continue'}
          </button>
        </form>

        <div className="auth-footer" style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <span>New seller? <Link to="/seller/register">Create an account</Link></span>
          <Link to="/seller/reset-password">Forgot password?</Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default SellerLogin;
