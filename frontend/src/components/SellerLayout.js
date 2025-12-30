import React, { useContext, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { SellerContext } from '../context/SellerContext';
import './SellerLayout.css';

const SellerLayout = () => {
  const { seller, logout } = useContext(SellerContext);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/seller/login');
  };

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    { path: '/seller/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/seller/products', label: 'Products', icon: '📦' },
    { path: '/seller/orders', label: 'Orders', icon: '🛒' },
    { path: '/seller/payments', label: 'Payments', icon: '💳' },
    { path: '/seller/returns', label: 'Returns', icon: '🔄' },
    { path: '/seller/analytics', label: 'Analytics', icon: '📈' },
    { path: '/seller/settings', label: 'Settings', icon: '⚙️' }
  ];

  return (
    <div className="seller-layout">
      {/* Header */}
      <header className="seller-header">
        <div className="header-left">
          <button 
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
          <h1 className="header-title">🔥 FIRE STORE</h1>
        </div>
        <div className="header-right">
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.5)',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontSize: '18px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            >
              {seller?.storeName?.charAt(0)?.toUpperCase() || 'S'}
            </button>
            
            {showProfileMenu && (
              <>
                <div 
                  style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 999
                  }}
                  onClick={() => setShowProfileMenu(false)}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '50px',
                    right: '0',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    minWidth: '200px',
                    zIndex: 1000,
                    overflow: 'hidden',
                    border: '1px solid #e5e5e5'
                  }}
                >
                  <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ fontWeight: '600', color: '#1d1d1f', fontSize: '14px', marginBottom: '4px' }}>
                      {seller?.storeName || 'Seller'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#86868b' }}>
                      {seller?.email || 'seller@store.com'}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#ff3b30',
                      textAlign: 'left',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    🚪 Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="seller-container">
        {/* Sidebar */}
        <aside className={`seller-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="seller-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SellerLayout;
