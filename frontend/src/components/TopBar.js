import React, { useContext } from 'react';
import { RoleContext } from '../context/RoleContext';
import { useAuth } from '../context/AuthContext';
import { SellerContext } from '../context/SellerContext';
import './TopBar.css';

const TopBar = () => {
  const { role, switchRole } = useContext(RoleContext);
  const { logout: customerLogout } = useAuth();
  const { logout: sellerLogout } = useContext(SellerContext);

  const handleRoleSwitch = (newRole) => {
    // Logout current user when switching roles
    if (role === 'customer') {
      customerLogout();
    } else {
      sellerLogout();
    }
    switchRole(newRole);
  };

  return (
    <div className="topbar">
      <div className="topbar-left">
        <h1 className="topbar-title">🎆 Fire Store</h1>
      </div>
      <div className="topbar-right">
        <div className="role-selector">
          <button
            className={`role-btn ${role === 'customer' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('customer')}
          >
            👤 Customer
          </button>
          <button
            className={`role-btn ${role === 'seller' ? 'active' : ''}`}
            onClick={() => handleRoleSwitch('seller')}
          >
            🏪 Seller
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
