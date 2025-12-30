import React, { useState, useContext, useEffect } from 'react';
import { SellerContext } from '../../context/SellerContext';
import '../Profile.css';

const SellerReturns = () => {
  const { api } = useContext(SellerContext);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      // Fetch all orders and filter for return requests
      const { data } = await api.get('/sellers/orders/');
      const ordersWithReturns = (data.orders || []).filter(order => 
        order.returnRequest?.requested
      );
      
      // Transform orders into return items
      const returnItems = ordersWithReturns.map(order => ({
        _id: order._id,
        orderId: order._id,
        customer: order.user || { name: 'Unknown' },
        reason: order.returnRequest.reason,
        amount: order.pricing?.total || order.totalAmount || 0,
        status: order.returnRequest.status,
        requestedAt: order.returnRequest.requestedAt,
        processedAt: order.returnRequest.processedAt,
        items: order.items || []
      }));
      
      setReturns(returnItems);
    } catch (error) {
      console.error('Error fetching returns:', error);
      setReturns([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReturnAction = async (orderId, action) => {
    try {
      await api.put(`/sellers/orders/${orderId}/status`, { 
        status: action,
        notes: action === 'rejected' ? 'Return rejected by seller' : ''
      });
      fetchReturns();
    } catch (error) {
      console.error('Error updating return:', error);
      alert('Failed to update return status');
    }
  };

  const filteredReturns = filterStatus === 'all'
    ? returns
    : returns.filter(ret => ret.status === filterStatus);

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading returns...</div>;
  }

  return (
    <div className="returns-page" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0' }}>🔄 Returns & Refunds</h1>
        <p style={{ color: '#86868b', margin: 0 }}>{returns.length} return request{returns.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="returns-content" style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="filter-returns" style={{ marginRight: '10px', fontWeight: '500' }}>Filter:</label>
          <select 
            id="filter-returns"
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ 
              padding: '8px 12px', 
              border: '1px solid #d2d2d7', 
              borderRadius: '6px', 
              fontSize: '14px',
              backgroundColor: 'white',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Returns</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="picked-up">Picked Up</option>
            <option value="inspected">Inspected</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {filteredReturns.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #d2d2d7' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Order ID</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Customer</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Items</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Reason</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReturns.map((returnItem) => (
                  <tr key={returnItem._id} style={{ borderBottom: '1px solid #f2f2f7' }}>
                    <td style={{ padding: '12px' }}>#{returnItem._id.slice(-6)}</td>
                    <td style={{ padding: '12px' }}>{returnItem.customer?.name || 'Unknown'}</td>
                    <td style={{ padding: '12px' }}>{returnItem.items?.length || 0} item(s)</td>
                    <td style={{ padding: '12px' }}>{returnItem.reason}</td>
                    <td style={{ padding: '12px' }}>₹{returnItem.amount?.toFixed(2) || '0.00'}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        backgroundColor: 
                          returnItem.status === 'refunded' ? '#34c759' : 
                          returnItem.status === 'inspected' ? '#30d158' :
                          returnItem.status === 'picked-up' ? '#5e5ce6' :
                          returnItem.status === 'approved' ? '#0071e3' :
                          returnItem.status === 'rejected' ? '#ff3b30' :
                          '#ff9500',
                        color: 'white'
                      }}>
                        {returnItem.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      {returnItem.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleReturnAction(returnItem._id, 'approved')}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#34c759',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '12px',
                              cursor: 'pointer',
                              fontWeight: '500'
                            }}
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => handleReturnAction(returnItem._id, 'rejected')}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#ff3b30',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '12px',
                              cursor: 'pointer',
                              fontWeight: '500'
                            }}
                          >
                            ✗ Reject
                          </button>
                        </div>
                      )}
                      {returnItem.status === 'approved' && (
                        <select 
                          value={returnItem.status}
                          onChange={(e) => handleReturnAction(returnItem._id, e.target.value)}
                          style={{ 
                            padding: '6px 12px', 
                            border: '1px solid #d2d2d7', 
                            borderRadius: '6px', 
                            fontSize: '12px',
                            backgroundColor: 'white',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="approved">Approved</option>
                          <option value="picked-up">Picked Up</option>
                          <option value="inspected">Inspected</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      )}
                      {['picked-up', 'inspected'].includes(returnItem.status) && (
                        <select 
                          value={returnItem.status}
                          onChange={(e) => handleReturnAction(returnItem._id, e.target.value)}
                          style={{ 
                            padding: '6px 12px', 
                            border: '1px solid #d2d2d7', 
                            borderRadius: '6px', 
                            fontSize: '12px',
                            backgroundColor: 'white',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="picked-up">Picked Up</option>
                          <option value="inspected">Inspected</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      )}
                      {['rejected', 'refunded'].includes(returnItem.status) && (
                        <span style={{ fontSize: '12px', color: '#86868b' }}>
                          {returnItem.status === 'refunded' ? '✓ Completed' : '✗ Closed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#86868b', backgroundColor: '#f5f5f7', borderRadius: '12px' }}>
            <p>No {filterStatus !== 'all' ? filterStatus : ''} returns found.</p>
          </div>
        )}
      </div>
      </div>
    );
  };

  export default SellerReturns;
