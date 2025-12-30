import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Auth.css';

const VerifyPhone = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [step, setStep] = useState('input'); // 'input' or 'verify'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    // Get user ID from context or location state
    if (user?.id) {
      setUserId(user.id);
    } else if (location.state?.userId) {
      setUserId(location.state.userId);
    } else {
      // If no user info, redirect to login
      navigate('/login');
    }
  }, [user, location, navigate]);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validate phone number
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Please enter a valid 10-digit mobile number');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await api.post(
        '/auth/send-phone-otp',
        { phone, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('OTP sent to your phone number');
        setStep('verify');
        
        // Show OTP in console for development
        if (response.data.otp) {
          console.log('🔐 Development OTP:', response.data.otp);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await api.post(
        '/auth/verify-phone-otp',
        { phone, otp, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('🎉 Phone number verified successfully! Redirecting...');
        
        // Update user in localStorage with phoneVerified: true
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          user.phoneVerified = true;
          user.phone = phone;
          localStorage.setItem('user', JSON.stringify(user));
        }
        
        setTimeout(() => {
          navigate('/products');
          window.location.reload(); // Reload to update auth context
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
    setOtp('');

    try {
      const token = localStorage.getItem('token');
      const response = await api.post(
        '/auth/send-phone-otp',
        { phone, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('New OTP sent to your phone!');
        
        if (response.data.otp) {
          console.log('🔐 Development OTP:', response.data.otp);
        }
      }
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

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Only digits
    if (value.length <= 10) {
      setPhone(value);
    }
  };

  const handleSkip = () => {
    navigate('/products');
  };

  const handleChangePhone = () => {
    setStep('input');
    setOtp('');
    setError('');
    setSuccess('');
  };

  if (!userId) {
    return <div>Loading...</div>;
  }

  // Step 1: Enter Phone Number
  if (step === 'input') {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Verify Your Phone</h2>
          
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          
          <form onSubmit={handleSendOTP}>
            <div className="form-group">
              <label htmlFor="phone">Mobile Number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={handlePhoneChange}
                placeholder="10-digit mobile number"
                required
                autoFocus
                pattern="[6-9][0-9]{9}"
                maxLength="10"
                autoComplete="tel"
              />
              <small>Enter your 10-digit mobile number</small>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading || phone.length !== 10}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>

          <div className="auth-footer">
            <p style={{ marginTop: '16px' }}>
              <button onClick={handleSkip} className="link-btn">Skip for now</button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Verify OTP
  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Verify Your Phone</h2>
        
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        
        <div className="alert alert-info">
          We've sent a 6-digit verification code to<br />
          <strong>+91 {phone}</strong>
        </div>
        
        <form onSubmit={handleVerifyOTP}>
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
            <small>Enter the 6-digit code from your SMS</small>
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
            <button onClick={handleChangePhone} className="link-btn">Change Phone Number</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyPhone;
