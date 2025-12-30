import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { SellerContext } from '../../../context/SellerContext';
import '../../Auth.css';

const SellerResetPassword = () => {
  const { sendPasswordResetOtp, resetPasswordWithOtp } = useContext(SellerContext);
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await sendPasswordResetOtp(email);
      setMessage('OTP sent to your email. Enter it below to set a new password.');
      setStep('verify');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await resetPasswordWithOtp({ email, otp, newPassword });
      setMessage('Password reset successful. You can now sign in.');
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP or password');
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
        <div className="auth-card" style={{ maxWidth: '480px' }}>
          <h2>Reset Seller Password</h2>
        <p style={{ color: '#86868b', marginBottom: '16px', fontSize: '14px' }}>
          We will email you a 6-digit code to reset your password.
        </p>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {step === 'request' && (
          <form onSubmit={handleSend}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seller@email.com"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label htmlFor="otp">OTP</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6-digit code"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading || otp.length !== 6} style={{ width: '100%' }}>
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="auth-footer" style={{ textAlign: 'center' }}>
            <Link to="/seller/login">Return to sign in</Link>
          </div>
        )}

        <div className="auth-footer">
          Remembered your password? <Link to="/seller/login">Sign in</Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default SellerResetPassword;
