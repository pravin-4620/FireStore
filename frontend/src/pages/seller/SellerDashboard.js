import React, { useState, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SellerContext } from '../../context/SellerContext';
import './SellerDashboard.css';

const SellerDashboard = () => {
  const { seller, api } = useContext(SellerContext);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    pendingOrders: 0
  });
  const [earnings, setEarnings] = useState({
    today: 0,
    week: 0,
    month: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch order stats
      const { data: orderStats } = await api.get('/sellers/orders/stats');
      setStats({
        totalOrders: orderStats.stats.totalOrders || 0,
        totalRevenue: orderStats.stats.totalRevenue || 0,
        totalProducts: seller?.totalProducts || 0,
        pendingOrders: orderStats.ordersByStatus?.find(s => s._id === 'confirmed')?.count || 0
      });

      // Fetch earnings - today
      const { data: earningToday } = await api.get('/sellers/payments/earnings?period=today');
      const { data: earningWeek } = await api.get('/sellers/payments/earnings?period=week');
      const { data: earningMonth } = await api.get('/sellers/payments/earnings?period=month');

      setEarnings({
        today: earningToday.earnings.totalRevenue || 0,
        week: earningWeek.earnings.totalRevenue || 0,
        month: earningMonth.earnings.totalRevenue || 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: 'calc(100vh - 70px)', 
        background: '#f5f5f7' 
      }}>
        <div style={{ fontSize: '18px', color: '#86868b' }}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={{ background: '#f5f5f7', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ marginBottom: '48px' }}>
          <h1 style={{ fontSize: '40px', fontWeight: '700', margin: '0 0 8px 0', color: '#1d1d1f', letterSpacing: '-0.5px' }}>
            📊 Dashboard
          </h1>
          <p style={{ color: '#86868b', margin: 0, fontSize: '17px' }}>
            Welcome back, {seller?.firstName || seller?.storeName}!
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '24px', color: '#1d1d1f', letterSpacing: '-0.5px' }}>
            📈 Performance Overview
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px' }}>
            <div style={{ 
              padding: '32px 24px', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
              borderRadius: '18px', 
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
              transition: 'transform 0.3s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                Total Orders
              </div>
              <div style={{ fontSize: '42px', fontWeight: '700', color: 'white' }}>{stats.totalOrders}</div>
            </div>
            
            <div style={{ 
              padding: '32px 24px', 
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
              borderRadius: '18px', 
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(245, 87, 108, 0.3)',
              transition: 'transform 0.3s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                Total Revenue
              </div>
              <div style={{ fontSize: '42px', fontWeight: '700', color: 'white' }}>₹{stats.totalRevenue.toFixed(2)}</div>
            </div>
            
            <div style={{ 
              padding: '32px 24px', 
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 
              borderRadius: '18px', 
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(79, 172, 254, 0.3)',
              transition: 'transform 0.3s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                Products Listed
              </div>
              <div style={{ fontSize: '42px', fontWeight: '700', color: 'white' }}>{stats.totalProducts}</div>
            </div>
            
            <div style={{ 
              padding: '32px 24px', 
              background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', 
              borderRadius: '18px', 
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(250, 112, 154, 0.3)',
              transition: 'transform 0.3s',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '12px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                Pending Orders
              </div>
              <div style={{ fontSize: '42px', fontWeight: '700', color: 'white' }}>{stats.pendingOrders}</div>
            </div>
          </div>
        </div>

        {/* Earnings Section */}
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '24px', color: '#1d1d1f', letterSpacing: '-0.5px' }}>
            💰 Earnings Summary
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
            <div style={{ 
              padding: '28px 24px', 
              background: 'white', 
              borderRadius: '18px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e5e7',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{ fontSize: '13px', color: '#86868b', marginBottom: '8px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                Today
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#1d1d1f' }}>₹{earnings.today.toFixed(2)}</div>
            </div>
            
            <div style={{ 
              padding: '28px 24px', 
              background: 'white', 
              borderRadius: '18px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e5e7',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{ fontSize: '13px', color: '#86868b', marginBottom: '8px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                This Week
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#1d1d1f' }}>₹{earnings.week.toFixed(2)}</div>
            </div>
            
            <div style={{ 
              padding: '28px 24px', 
              background: 'white', 
              borderRadius: '18px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e5e7',
              transition: 'all 0.3s'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{ fontSize: '13px', color: '#86868b', marginBottom: '8px', textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.5px' }}>
                This Month
              </div>
              <div style={{ fontSize: '32px', fontWeight: '700', color: '#1d1d1f' }}>₹{earnings.month.toFixed(2)}</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '24px', color: '#1d1d1f', letterSpacing: '-0.5px' }}>
            ⚡ Quick Actions
          </h2>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link 
              to="/seller/products/add" 
                className="btn btn-primary"
                style={{
                  backgroundColor: '#0071e3',
                  color: 'white',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '16px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'all 0.2s'
                }}
              >
                + Add New Product
              </Link>
              <Link 
                to="/seller/products" 
                className="btn btn-secondary"
                style={{
                  backgroundColor: 'white',
                  color: '#0071e3',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '16px',
                  border: '1px solid #d2d2d7',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'all 0.2s'
                }}
              >
                Manage Products
              </Link>
              <Link 
                to="/seller/orders" 
                className="btn btn-secondary"
                style={{
                  backgroundColor: 'white',
                  color: '#0071e3',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '16px',
                  border: '1px solid #d2d2d7',
                  cursor: 'pointer',
                  display: 'inline-block',
                  transition: 'all 0.2s'
                }}
              >
                View Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
  );
};

export default SellerDashboard;
