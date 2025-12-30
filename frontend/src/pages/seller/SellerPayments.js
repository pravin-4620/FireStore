import React, { useState, useContext, useEffect } from 'react';
import { SellerContext } from '../../context/SellerContext';
import '../Profile.css';

const SellerPayments = () => {
  const { api } = useContext(SellerContext);
  const [earnings, setEarnings] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchEarningsData();
  }, [period]);

  const fetchEarningsData = async () => {
    try {
      const { data: earningsData } = await api.get(`/sellers/payments/earnings?period=${period}`);
      setEarnings(earningsData);

      const { data: transactionsData } = await api.get('/sellers/payments/transactions');
      setTransactions(transactionsData.transactions);
    } catch (error) {
      console.error('Error fetching earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async () => {
    try {
      await api.post('/sellers/payments/request-payout', {});
      alert('Payout request submitted successfully!');
      fetchEarningsData();
    } catch (error) {
      console.error('Error requesting payout:', error);
      alert('Failed to request payout');
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading earnings data...</div>;
  }

  return (
    <div className="payments-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0' }}>💳 Payments & Earnings</h1>
        <p style={{ color: '#86868b', margin: 0 }}>Track your revenue and manage payouts</p>
      </div>

      <div className="payments-content">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px', border: '2px solid #0071e3' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Total Earnings</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>₹{earnings?.totalEarnings?.toFixed(2) || '0.00'}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Pending Settlement</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>₹{earnings?.pendingAmount?.toFixed(2) || '0.00'}</p>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#86868b' }}>Commission Rate</h3>
              <p style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#000' }}>{earnings?.commissionRate || '0'}%</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginBottom: '30px', justifyContent: 'space-between', alignItems: 'center' }}>
            <select 
              value={period} 
              onChange={(e) => setPeriod(e.target.value)}
              style={{ padding: '8px 12px', border: '1px solid #d2d2d7', borderRadius: '8px' }}
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
            </select>
            <button 
              className="btn btn-primary" 
              onClick={handleRequestPayout}
              style={{ padding: '8px 16px', backgroundColor: '#0071e3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}
            >
              Request Payout
            </button>
          </div>

          <h3 style={{ marginBottom: '15px' }}>Transaction History</h3>
          {transactions.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #d2d2d7' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Order ID</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Commission</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Net Amount</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction._id} style={{ borderBottom: '1px solid #f2f2f7' }}>
                      <td style={{ padding: '12px' }}>{new Date(transaction.date).toLocaleDateString()}</td>
                      <td style={{ padding: '12px' }}>#{transaction.orderId?.slice(-6) || 'N/A'}</td>
                      <td style={{ padding: '12px' }}>₹{transaction.amount?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '12px' }}>₹{transaction.commission?.toFixed(2) || '0.00'}</td>
                      <td style={{ padding: '12px' }}>₹{(transaction.amount - (transaction.commission || 0)).toFixed(2)}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: transaction.status === 'completed' ? '#34c759' : '#ff9500',
                          color: 'white'
                        }}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#86868b', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
              <p>No transactions yet. Complete your first sale to see earnings!</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  export default SellerPayments;
