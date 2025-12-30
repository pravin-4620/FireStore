import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Auth.css';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUserAfterVerification } = useAuth();
  
  const email = location.state?.email;
  const purpose = location.state?.purpose || 'registration';

  // Redirect if no email provided
  React.useEffect(() => {
    if (!email) {
      navigate('/login');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/auth/verify-otp', {
        email,
        otp,
        purpose
      });

      if (response.data.success) {
        // Store token and user in localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Update AuthContext user state
        setUserAfterVerification(response.data.user);
        
        // Show success message
        const isRegistration = purpose === 'registration';
        setSuccess(isRegistration ? '🎉 Email verified successfully!' : '✓ Login successful! Redirecting...');
        
        // Wait 1.5 seconds before redirecting
        setTimeout(() => {
          // If registration and phone not verified, go to phone verification
          if (isRegistration && !response.data.user.phoneVerified) {
            navigate('/verify-phone', { 
              state: { userId: response.data.user.id } 
            });
          } else {
            // Otherwise redirect based on role
            const role = response.data.user.role;
            if (role === 'admin') {
              navigate('/admin/dashboard');
            } else if (role === 'seller') {
              navigate('/seller/dashboard');
            } else {
              navigate('/products');
            }
          }
        }, 1500);
      }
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
      await api.post('/auth/resend-otp', { email, purpose });
      alert('New OTP sent to your email!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Only digits
    if (value.length <= 6) {
      setOtp(value);
    }
  };

  return (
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
              style={{ 
                textAlign: 'center', 
                fontSize: '24px', 
                letterSpacing: '8px',
                fontWeight: '600'
              }}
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
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
