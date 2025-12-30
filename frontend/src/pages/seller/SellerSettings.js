import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SellerContext } from '../../context/SellerContext';
import '../Profile.css';

const SellerSettings = () => {
  const { seller, api, updateProfile, updateBankDetails, changePassword, logout } = useContext(SellerContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  
  // Profile form
  const [profile, setProfile] = useState({
    storeName: '',
    email: '',
    phone: '',
    businessType: '',
    gstNumber: '',
    panNumber: ''
  });

  // Bank form
  const [bankDetails, setBankDetails] = useState({
    accountNumber: '',
    ifscCode: '',
    accountHolderName: '',
    bankName: ''
  });

  // Password form
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (seller) {
      setProfile({
        storeName: seller.storeName || '',
        email: seller.email || '',
        phone: seller.phone || '',
        businessType: seller.businessType || '',
        gstNumber: seller.gstNumber || '',
        panNumber: seller.panNumber || ''
      });
      setBankDetails({
        accountNumber: seller.bankDetails?.accountNumber || '',
        ifscCode: seller.bankDetails?.ifscCode || '',
        accountHolderName: seller.bankDetails?.accountHolderName || '',
        bankName: seller.bankDetails?.bankName || ''
      });
    }
  }, [seller]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(profile);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleBankUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateBankDetails(bankDetails);
      alert('Bank details updated successfully!');
    } catch (error) {
      alert('Failed to update bank details');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    setLoading(true);
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });
      alert('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      alert('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header">
          <h1>⚙️ Settings</h1>
        </div>

        <div className="profile-nav">
          <Link to="/seller/dashboard" className="profile-nav-item">Dashboard</Link>
          <Link to="/seller/products" className="profile-nav-item">Products</Link>
          <Link to="/seller/products/add" className="profile-nav-item">+ Add Product</Link>
          <Link to="/seller/orders" className="profile-nav-item">Orders</Link>
          <Link to="/seller/payments" className="profile-nav-item">Payments</Link>
          <Link to="/seller/returns" className="profile-nav-item">Returns</Link>
          <Link to="/seller/analytics" className="profile-nav-item">Analytics</Link>
          <Link to="/seller/settings" className="profile-nav-item active">Settings</Link>
        </div>

        <div className="profile-content">
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', borderBottom: '2px solid #f2f2f7' }}>
            <button 
              onClick={() => setActiveTab('profile')}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'profile' ? '3px solid #0071e3' : 'none',
                color: activeTab === 'profile' ? '#000' : '#86868b',
                cursor: 'pointer',
                fontWeight: activeTab === 'profile' ? '600' : '400',
                fontSize: '14px'
              }}
            >
              Profile Settings
            </button>
            <button 
              onClick={() => setActiveTab('bank')}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'bank' ? '3px solid #0071e3' : 'none',
                color: activeTab === 'bank' ? '#000' : '#86868b',
                cursor: 'pointer',
                fontWeight: activeTab === 'bank' ? '600' : '400',
                fontSize: '14px'
              }}
            >
              Bank Details
            </button>
            <button 
              onClick={() => setActiveTab('security')}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: 'none',
                borderBottom: activeTab === 'security' ? '3px solid #0071e3' : 'none',
                color: activeTab === 'security' ? '#000' : '#86868b',
                cursor: 'pointer',
                fontWeight: activeTab === 'security' ? '600' : '400',
                fontSize: '14px'
              }}
            >
              Security
            </button>
          </div>

          {/* Profile Settings Tab */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileUpdate} style={{ maxWidth: '500px' }}>
              <div className="form-group">
                <label htmlFor="storeName">Store Name</label>
                <input
                  id="storeName"
                  type="text"
                  value={profile.storeName}
                  onChange={(e) => setProfile({...profile, storeName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({...profile, email: e.target.value})}
                  required
                  disabled
                  style={{ backgroundColor: '#f5f5f7' }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({...profile, phone: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="businessType">Business Type</label>
                <select
                  id="businessType"
                  value={profile.businessType}
                  onChange={(e) => setProfile({...profile, businessType: e.target.value})}
                  required
                >
                  <option value="">Select Business Type</option>
                  <option value="individual">Individual</option>
                  <option value="partnership">Partnership</option>
                  <option value="llc">LLC</option>
                  <option value="corporation">Corporation</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="gstNumber">GST Number</label>
                <input
                  id="gstNumber"
                  type="text"
                  value={profile.gstNumber}
                  onChange={(e) => setProfile({...profile, gstNumber: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label htmlFor="panNumber">PAN Number</label>
                <input
                  id="panNumber"
                  type="text"
                  value={profile.panNumber}
                  onChange={(e) => setProfile({...profile, panNumber: e.target.value})}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Updating...' : 'Save Profile'}
              </button>
            </form>
          )}

          {/* Bank Details Tab */}
          {activeTab === 'bank' && (
            <form onSubmit={handleBankUpdate} style={{ maxWidth: '500px' }}>
              <div className="form-group">
                <label htmlFor="bankName">Bank Name</label>
                <input
                  id="bankName"
                  type="text"
                  value={bankDetails.bankName}
                  onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="accountHolderName">Account Holder Name</label>
                <input
                  id="accountHolderName"
                  type="text"
                  value={bankDetails.accountHolderName}
                  onChange={(e) => setBankDetails({...bankDetails, accountHolderName: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="accountNumber">Account Number</label>
                <input
                  id="accountNumber"
                  type="text"
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ifscCode">IFSC Code</label>
                <input
                  id="ifscCode"
                  type="text"
                  value={bankDetails.ifscCode}
                  onChange={(e) => setBankDetails({...bankDetails, ifscCode: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Updating...' : 'Save Bank Details'}
              </button>
            </form>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div>
              <form onSubmit={handlePasswordChange} style={{ maxWidth: '500px', marginBottom: '40px' }}>
                <h3 style={{ marginBottom: '20px' }}>Change Password</h3>
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    id="currentPassword"
                    type="password"
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                  {loading ? 'Updating...' : 'Change Password'}
                </button>
              </form>

              <div style={{ maxWidth: '500px', padding: '20px', backgroundColor: '#fff3cd', borderRadius: '12px' }}>
                <h3 style={{ marginBottom: '15px' }}>Account Actions</h3>
                <button 
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#ff3b30',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerSettings;
