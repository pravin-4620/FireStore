import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './MyOrders.css';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8080';
    return `${baseUrl}${imagePath}`;
  };

  useEffect(() => {
    fetchOrders();
    
    // Auto-refresh every 10 seconds to see seller updates
    const interval = setInterval(() => {
      fetchOrders();
    }, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders);
    } catch (err) {
      setError('Failed to load orders');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      ordered: '#ff9500',
      confirmed: '#30d158',
      packed: '#5e5ce6',
      shipped: '#0071e3',
      delivered: '#00c853',
      cancelled: '#ff3b30'
    };
    return colors[status] || '#86868b';
  };

  const handleCancelRequest = async () => {
    if (!cancelReason.trim()) {
      setActionMessage('Please provide a reason for cancellation');
      return;
    }

    try {
      await api.post(`/orders/${selectedOrder}/cancel-request`, { reason: cancelReason });
      setActionMessage('✓ Cancel request submitted successfully');
      setShowCancelModal(false);
      setCancelReason('');
      fetchOrders();
      setTimeout(() => setActionMessage(''), 3000);
    } catch (err) {
      setActionMessage('✗ Failed to submit cancel request');
      console.error(err);
    }
  };

  const handleReturnRequest = async () => {
    if (!returnReason.trim()) {
      setActionMessage('Please provide a reason for return');
      return;
    }

    try {
      await api.post(`/orders/${selectedOrder}/return-request`, { reason: returnReason });
      setActionMessage('✓ Return request submitted successfully');
      setShowReturnModal(false);
      setReturnReason('');
      fetchOrders();
      setTimeout(() => setActionMessage(''), 3000);
    } catch (err) {
      setActionMessage('✗ Failed to submit return request');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>Loading orders...</div>;
  }

  return (
    <div className="orders-page">
      <div className="container">
        <h1>My Orders</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {actionMessage && (
          <div className={`alert ${actionMessage.includes('✓') ? 'alert-success' : 'alert-error'}`}>
            {actionMessage}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="empty-orders">
            <div className="empty-icon">📦</div>
            <h3>No orders yet</h3>
            <p>Start shopping to see your orders here</p>
            <Link to="/products" className="btn btn-primary btn-large">Browse Products</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div>
                    <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
                    <p className="order-date">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="order-status">
                    <span
                      className="status-badge"
                      style={{ background: getStatusColor(order.orderStatus) }}
                    >
                      {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="order-items">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-item">
                      <div className="item-image">
                        {item.product?.images?.[0] ? (
                          <img src={getImageUrl(item.product.images[0].url || item.product.images[0])} alt={item.product.name} />
                        ) : (
                          <div className="no-image">🎆</div>
                        )}
                      </div>
                      <div className="item-info">
                        <h4>{item.product?.name || 'Product'}</h4>
                        <p>Quantity: {item.quantity} × ₹{item.price}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Return Status Timeline */}
                {order.returnRequest?.requested && (
                  <div style={{
                    marginTop: '16px',
                    padding: '16px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px',
                    border: '1px solid #dee2e6'
                  }}>
                    <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: '#1d1d1f' }}>
                      Return Request Details
                    </h4>
                    <div style={{ fontSize: '13px', color: '#6c757d', lineHeight: '1.6' }}>
                      <p><strong>Reason:</strong> {order.returnRequest.reason}</p>
                      <p><strong>Status:</strong> {order.returnRequest.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
                      {order.returnRequest.requestedAt && (
                        <p><strong>Requested:</strong> {new Date(order.returnRequest.requestedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      )}
                      {order.returnRequest.processedAt && (
                        <p><strong>Processed:</strong> {new Date(order.returnRequest.processedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      )}
                      {order.returnRequest.pickedUpAt && (
                        <p><strong>Picked Up:</strong> {new Date(order.returnRequest.pickedUpAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      )}
                      {order.returnRequest.inspectedAt && (
                        <p><strong>Inspected:</strong> {new Date(order.returnRequest.inspectedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      )}
                      {order.returnRequest.refundedAt && (
                        <p><strong>Refunded:</strong> {new Date(order.returnRequest.refundedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      )}
                      {order.returnRequest.sellerNotes && (
                        <p><strong>Seller Notes:</strong> {order.returnRequest.sellerNotes}</p>
                      )}
                    </div>
                    
                    {/* Return Progress Tracker */}
                    {order.returnRequest.status !== 'rejected' && (
                      <div style={{ marginTop: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                          <div style={{ position: 'absolute', top: '12px', left: 0, right: 0, height: '2px', backgroundColor: '#dee2e6', zIndex: 0 }}>
                            <div style={{ 
                              height: '100%', 
                              backgroundColor: '#0071e3',
                              width: 
                                order.returnRequest.status === 'refunded' ? '100%' :
                                order.returnRequest.status === 'inspected' ? '75%' :
                                order.returnRequest.status === 'picked-up' ? '50%' :
                                order.returnRequest.status === 'approved' ? '25%' : '0%',
                              transition: 'width 0.3s'
                            }}></div>
                          </div>
                          {['pending', 'approved', 'picked-up', 'inspected', 'refunded'].map((stage, idx) => (
                            <div key={stage} style={{ 
                              display: 'flex', 
                              flexDirection: 'column', 
                              alignItems: 'center', 
                              zIndex: 1,
                              flex: 1
                            }}>
                              <div style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                backgroundColor: 
                                  ['pending', 'approved', 'picked-up', 'inspected', 'refunded'].indexOf(order.returnRequest.status) >= idx
                                    ? '#0071e3' : '#dee2e6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontSize: '10px',
                                fontWeight: '600',
                                marginBottom: '4px'
                              }}>
                                {['pending', 'approved', 'picked-up', 'inspected', 'refunded'].indexOf(order.returnRequest.status) >= idx ? '✓' : idx + 1}
                              </div>
                              <span style={{ fontSize: '10px', textAlign: 'center', color: '#6c757d', maxWidth: '60px' }}>
                                {stage.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="order-footer">
                  <div className="order-total">
                    <span>Total Amount:</span>
                    <span className="amount">₹{order.pricing?.total?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="order-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <Link to={`/orders/${order._id}`} className="btn btn-secondary">
                      View Details
                    </Link>
                    
                    {order.orderStatus === 'delivered' && !order.returnRequest?.requested && (
                      <button 
                        className="btn btn-warning"
                        onClick={() => {
                          setSelectedOrder(order._id);
                          setShowReturnModal(true);
                        }}
                        style={{ backgroundColor: '#ff9500', color: 'white', border: 'none' }}
                      >
                        Request Return
                      </button>
                    )}
                    
                    {['ordered', 'confirmed'].includes(order.orderStatus) && !order.cancelRequest?.requested && order.orderStatus !== 'cancelled' && (
                      <button 
                        className="btn btn-danger"
                        onClick={() => {
                          setSelectedOrder(order._id);
                          setShowCancelModal(true);
                        }}
                        style={{ backgroundColor: '#ff3b30', color: 'white', border: 'none' }}
                      >
                        Cancel Order
                      </button>
                    )}

                    {order.cancelRequest?.requested && !order.cancelRequest.approved && !order.cancelRequest.rejected && order.orderStatus !== 'cancelled' && (
                      <button 
                        className="btn btn-secondary"
                        style={{ 
                          padding: '8px 16px',
                          fontSize: '14px',
                          backgroundColor: '#f5f5f7',
                          color: '#1d1d1f',
                          border: '1px solid #d2d2d7',
                          cursor: 'default',
                          opacity: 0.9
                        }}
                        disabled
                      >
                        Cancel Requested
                      </button>
                    )}

                    {order.returnRequest?.requested && (
                      <div style={{ 
                        padding: '8px 14px', 
                        fontSize: '13px', 
                        backgroundColor: 
                          order.returnRequest.status === 'pending' ? '#fff3cd' :
                          order.returnRequest.status === 'approved' ? '#d1ecf1' :
                          order.returnRequest.status === 'picked-up' ? '#cce5ff' :
                          order.returnRequest.status === 'inspected' ? '#d4edda' :
                          order.returnRequest.status === 'refunded' ? '#d4edda' :
                          order.returnRequest.status === 'rejected' ? '#f8d7da' : '#e2e3e5',
                        color: 
                          order.returnRequest.status === 'pending' ? '#856404' :
                          order.returnRequest.status === 'approved' ? '#0c5460' :
                          order.returnRequest.status === 'picked-up' ? '#004085' :
                          order.returnRequest.status === 'inspected' ? '#155724' :
                          order.returnRequest.status === 'refunded' ? '#155724' :
                          order.returnRequest.status === 'rejected' ? '#721c24' : '#6c757d',
                        borderRadius: '6px',
                        border: `1px solid ${
                          order.returnRequest.status === 'pending' ? '#ffeaa7' :
                          order.returnRequest.status === 'approved' ? '#bee5eb' :
                          order.returnRequest.status === 'picked-up' ? '#b8daff' :
                          order.returnRequest.status === 'inspected' ? '#c3e6cb' :
                          order.returnRequest.status === 'refunded' ? '#c3e6cb' :
                          order.returnRequest.status === 'rejected' ? '#f5c6cb' : '#d6d8db'
                        }`,
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <span>
                          {order.returnRequest.status === 'pending' && '⏳'}
                          {order.returnRequest.status === 'approved' && '✓'}
                          {order.returnRequest.status === 'picked-up' && '📦'}
                          {order.returnRequest.status === 'inspected' && '🔍'}
                          {order.returnRequest.status === 'refunded' && '💰'}
                          {order.returnRequest.status === 'rejected' && '✗'}
                        </span>
                        Return: {order.returnRequest.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '32px',
              maxWidth: '500px',
              width: '90%'
            }}>
              <h3 style={{ marginBottom: '20px' }}>Cancel Order</h3>
              <p style={{ marginBottom: '16px', color: '#666' }}>Please provide a reason for cancellation:</p>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Changed my mind, found a better deal..."
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d2d2d7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  marginBottom: '20px'
                }}
              />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancelReason('');
                  }}
                  className="btn btn-secondary"
                >
                  Close
                </button>
                <button
                  onClick={handleCancelRequest}
                  className="btn btn-danger"
                  style={{ backgroundColor: '#ff3b30', color: 'white' }}
                >
                  Submit Request
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Return Modal */}
        {showReturnModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '32px',
              maxWidth: '500px',
              width: '90%'
            }}>
              <h3 style={{ marginBottom: '20px' }}>Request Return</h3>
              <p style={{ marginBottom: '16px', color: '#666' }}>Please provide a reason for return:</p>
              <textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="e.g., Defective product, not as described..."
                rows="4"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d2d2d7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  marginBottom: '20px'
                }}
              />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setShowReturnModal(false);
                    setReturnReason('');
                  }}
                  className="btn btn-secondary"
                >
                  Close
                </button>
                <button
                  onClick={handleReturnRequest}
                  className="btn btn-warning"
                  style={{ backgroundColor: '#ff9500', color: 'white' }}
                >
                  Submit Request
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
