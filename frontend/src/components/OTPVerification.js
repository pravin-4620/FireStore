import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import './OTPVerification.css';

const OTPVerification = ({ phoneNumber, onVerified, onCancel, purpose = 'registration' }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    // Send OTP when component mounts
    sendOTP();
  }, []);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  const sendOTP = async () => {
    try {
      setError('');
      setLoading(true);
      await api.post('/auth/send-otp', { phoneNumber, purpose });
      setSuccess('OTP sent to ' + phoneNumber);
      setResendTimer(30);
      setCanResend(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    if (value && !/^\d$/.test(value)) return; // Only allow numbers

    const newOTP = [...otp];
    newOTP[index] = value;
    setOtp(newOTP);

    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOTP = pastedData.split('');
    setOtp([...newOTP, ...Array(6 - newOTP.length).fill('')]);
    
    // Focus last filled input
    const lastIndex = Math.min(pastedData.length, 5);
    document.getElementById(`otp-${lastIndex}`).focus();
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter complete 6-digit OTP');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const response = await api.post('/auth/verify-otp', { 
        phoneNumber, 
        otp: otpCode,
        purpose 
      });
      
      setSuccess('✓ Phone verified successfully!');
      setTimeout(() => {
        onVerified(response.data);
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0').focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="otp-verification-overlay">
      <div className="otp-verification-modal">
        <div className="otp-header">
          <h2>Verify Phone Number</h2>
          <p>Enter the 6-digit code sent to</p>
          <p className="phone-number">{phoneNumber}</p>
        </div>

        <div className="otp-inputs">
          {otp.map((digit, index) => (
            <input
              key={index}
              id={`otp-${index}`}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleOTPChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className="otp-input"
              autoFocus={index === 0}
            />
          ))}
        </div>

        {error && <div className="otp-error">{error}</div>}
        {success && <div className="otp-success">{success}</div>}

        <button 
          className="otp-verify-btn"
          onClick={handleVerify}
          disabled={loading || otp.join('').length !== 6}
        >
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>

        <div className="otp-resend">
          {canResend ? (
            <button onClick={sendOTP} className="resend-btn">
              Resend OTP
            </button>
          ) : (
            <span>Resend OTP in {resendTimer}s</span>
          )}
        </div>

        <button className="otp-cancel-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
};

export default OTPVerification;
