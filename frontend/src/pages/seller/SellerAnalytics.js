import React, { useState, useContext, useEffect } from 'react';
import { SellerContext } from '../../context/SellerContext';
import '../Profile.css';

const SellerAnalytics = () => {
  const { api } = useContext(SellerContext);
  const [analytics, setAnalytics] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get(`/sellers/analytics?period=${period}`);
      setAnalytics(data);
      setTopProducts(data.topProducts || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading analytics...</div>;
  }

  return (
    <div className="analytics-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0' }}>📊 Analytics & Insights</h1>
        <p style={{ color: '#86868b', margin: 0 }}>Monitor your store performance</p>
      </div>

      <div className="analytics-content">
          <div style={{ marginBottom: '20px' }}>
            <select 
              value={period} 
              onChange={(e) => setPeriod(e.target.value)}
              style={{ padding: '8px 12px', border: '1px solid #d2d2d7', borderRadius: '8px' }}
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Total Sales</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>₹{analytics?.totalSales?.toFixed(2) || '0.00'}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Orders</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>{analytics?.totalOrders || 0}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Avg Order Value</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>₹{analytics?.avgOrderValue?.toFixed(2) || '0.00'}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Conversion Rate</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>{analytics?.conversionRate || '0'}%</p>
            </div>
          </div>

          <h3 style={{ marginBottom: '15px' }}>Top Products</h3>
          {topProducts.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #d2d2d7' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Product Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Units Sold</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Revenue</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Avg Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((product) => (
                    <tr key={product._id} style={{ borderBottom: '1px solid #f2f2f7' }}>
                      <td style={{ padding: '12px' }}>{product.name}</td>
                      <td style={{ padding: '12px' }}>{product.unitsSold}</td>
                      <td style={{ padding: '12px' }}>₹{product.revenue?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '12px' }}>{'⭐'.repeat(Math.floor(product.rating || 0))} {product.rating?.toFixed(1) || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#86868b', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <p>No analytics data available yet. Start selling to see insights!</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  export default SellerAnalytics;
