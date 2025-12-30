import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PhoneVerification.css';

const PhoneVerification = ({ userId, onVerified, onSkip }) => {
  const [step, setStep] = useState('input'); // 'input' or 'verify'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timer, setTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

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
      const response = await axios.post(
        'http://localhost:8080/api/auth/send-phone-otp',
        { phone, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('OTP sent to your phone number');
        setStep('verify');
        setTimer(60); // 60 seconds countdown
        setCanResend(false);
        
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
      const response = await axios.post(
        'http://localhost:8080/api/auth/verify-phone-otp',
        { phone, otp, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('Phone number verified successfully!');
        setTimeout(() => {
          if (onVerified) {
            onVerified(phone);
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
    setOtp('');
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:8080/api/auth/send-phone-otp',
        { phone, userId },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      );

      if (response.data.success) {
        setSuccess('OTP resent successfully');
        setTimer(60);
        setCanResend(false);
        
        if (response.data.otp) {
          console.log('🔐 Development OTP:', response.data.otp);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePhone = () => {
    setStep('input');
    setOtp('');
    setError('');
    setSuccess('');
    setTimer(0);
  };

  return (
    <div className="phone-verification-container">
      <div className="phone-verification-card">
        <div className="verification-icon">📱</div>
        <h2>Verify Your Phone Number</h2>
        <p className="verification-subtitle">
          {step === 'input' 
            ? 'We\'ll send you a one-time password to verify your number'
            : `Enter the 6-digit code sent to ${phone}`
          }
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {step === 'input' ? (
          <form onSubmit={handleSendOTP} className="verification-form">
            <div className="form-group">
              <label htmlFor="phone">Mobile Number</label>
              <div className="phone-input-group">
                <span className="country-code">+91</span>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  required
                  autoFocus
                  pattern="[6-9][0-9]{9}"
                  maxLength="10"
                />
              </div>
              <small>Enter your 10-digit mobile number</small>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading || phone.length !== 10}>
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>

            {onSkip && (
              <button type="button" onClick={onSkip} className="btn btn-text">
                Skip for now
              </button>
            )}
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="verification-form">
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit OTP"
                required
                autoFocus
                maxLength="6"
                className="otp-input"
              />
              <small>
                {timer > 0 ? (
                  `Resend OTP in ${timer}s`
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    className="link-button"
                    disabled={loading || !canResend}
                  >
                    Resend OTP
                  </button>
                )}
              </small>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading || otp.length !== 6}>
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>

            <button type="button" onClick={handleChangePhone} className="btn btn-secondary">
              Change Phone Number
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PhoneVerification;
