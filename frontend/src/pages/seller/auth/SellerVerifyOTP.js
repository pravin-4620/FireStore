import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { SellerContext } from '../../../context/SellerContext';
import '../../Auth.css';

const SellerVerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp, resendOtp, setSellerAfterVerification } = useContext(SellerContext);

  const email = location.state?.email;
  const purpose = location.state?.purpose || 'seller_registration';
  const tempToken = location.state?.tempToken;

  useEffect(() => {
    if (!email) {
      navigate('/seller/login');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await verifyOtp({ email, otp, purpose, tempToken });
      setSellerAfterVerification(response.seller);

      const isRegistration = purpose === 'seller_registration';
      setSuccess(isRegistration ? '🎉 Account created successfully! Redirecting...' : '✓ Login successful! Redirecting...');

      setTimeout(() => {
        navigate('/seller/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResending(true);
    setError('');
    try {
      await resendOtp({ email, purpose, tempToken });
      setSuccess('New OTP sent to your email!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 6) {
      setOtp(value);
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
          <h2>Verify Your Email</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <div className="alert alert-info">
          We've sent a 6-digit verification code to<br />
          <strong>{email}</strong>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="otp">Enter OTP</label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={handleOtpChange}
              placeholder="000000"
              required
              maxLength="6"
              autoComplete="off"
              autoFocus
              style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px', fontWeight: '600' }}
            />
            <small>Enter the 6-digit code from your email</small>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading || otp.length !== 6}>
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Didn't receive the code?</p>
          <button
            onClick={handleResendOTP}
            disabled={resending}
            className="btn btn-secondary"
            style={{ marginTop: '12px' }}
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
          <p style={{ marginTop: '16px' }}>
            <Link to="/seller/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
    </>
  );
};

export default SellerVerifyOTP;
