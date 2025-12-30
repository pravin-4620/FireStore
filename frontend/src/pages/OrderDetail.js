import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import './OrderDetail.css';

const OrderDetail = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      console.log('Fetching order with ID:', orderId);
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
      setLoading(false);
    } catch (err) {
      console.error('Order fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load order details');
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }

    try {
      await api.put(`/orders/${orderId}/cancel`, { reason: cancelReason });
      setShowCancelModal(false);
      fetchOrderDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  const downloadInvoice = async () => {
    try {
      setDownloading(true);
      
      // First generate invoice
      const generateRes = await api.post(`/invoices/generate/${orderId}`);
      const invoiceId = generateRes.data.invoice._id;
      
      // Download using axios with blob response
      const response = await api.get(`/invoices/${invoiceId}/download`, {
        responseType: 'blob'
      });
      
      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Invoice-${order.orderId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('Invoice error:', err);
      alert(err.response?.data?.message || 'Failed to download invoice.');
    } finally {
      setDownloading(false);
    }
  };

  const getStatusTimeline = () => {
    const statuses = ['ordered', 'confirmed', 'packed', 'shipped', 'delivered'];
    const currentIndex = statuses.indexOf(order.orderStatus);
    
    return statuses.map((status, index) => {
      const isCompleted = index <= currentIndex;
      const isCurrent = index === currentIndex;
      const statusHistory = order.statusHistory?.find(h => h.status === status);
      
      return {
        status,
        label: status.charAt(0).toUpperCase() + status.slice(1),
        isCompleted,
        isCurrent,
        timestamp: statusHistory?.timestamp
      };
    });
  };

  if (loading) return <div className="container"><div className="loading">Loading order details...</div></div>;
  if (error) return <div className="container"><div className="error-message">{error}</div></div>;
  if (!order) return null;

  const canCancel = ['ordered', 'confirmed'].includes(order.orderStatus);
  const timeline = getStatusTimeline();

  return (
    <div className="order-detail-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/my-orders')}>
          ← Back to Orders
        </button>

        <div className="order-header-section">
          <div>
            <h1>Order Details</h1>
            <p className="order-id">Order ID: <strong>{order.orderId}</strong></p>
          </div>
          <div className="header-actions">
            <button className="btn-download" onClick={downloadInvoice} disabled={downloading}>
              {downloading ? '⏳ Downloading...' : '📥 Download Invoice'}
            </button>
            {canCancel && (
              <button className="btn-cancel" onClick={() => setShowCancelModal(true)}>
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Order Tracking Timeline */}
        {order.orderStatus !== 'cancelled' && (
          <div className="tracking-timeline">
            <h2>Order Tracking</h2>
            <div className="timeline">
              {timeline.map((item, index) => (
                <div key={item.status} className={`timeline-item ${item.isCompleted ? 'completed' : ''} ${item.isCurrent ? 'current' : ''}`}>
                  <div className="timeline-marker">
                    {item.isCompleted ? '✓' : index + 1}
                  </div>
                  <div className="timeline-content">
                    <h4>{item.label}</h4>
                    {item.timestamp && (
                      <p className="timeline-date">
                        {new Date(item.timestamp).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                  </div>
                  {index < timeline.length - 1 && <div className="timeline-line"></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {order.orderStatus === 'cancelled' && (
          <div className="cancelled-banner">
            <h3>⚠️ Order Cancelled</h3>
            <p>Reason: {order.cancelReason || 'No reason provided'}</p>
          </div>
        )}

        {/* Order Details Cards */}
        <div className="detail-grid">
          {/* Order Information */}
          <div className="detail-card">
            <h3>Order Information</h3>
            <div className="info-list">
              <div className="info-row">
                <span>Order Date:</span>
                <strong>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
              </div>
              <div className="info-row">
                <span>Order Status:</span>
                <span className={`status-badge status-${order.orderStatus}`}>
                  {order.orderStatus.toUpperCase()}
                </span>
              </div>
              <div className="info-row">
                <span>Payment Method:</span>
                <strong>{order.paymentInfo?.method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</strong>
              </div>
              <div className="info-row">
                <span>Payment Status:</span>
                <span className={`payment-status ${order.paymentInfo?.status}`}>
                  {order.paymentInfo?.status?.toUpperCase()}
                </span>
              </div>
              {order.deliveryDate && (
                <div className="info-row">
                  <span>Delivered On:</span>
                  <strong>{new Date(order.deliveryDate).toLocaleDateString('en-IN')}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Return Request Details */}
          {order.returnRequest?.requested && (
            <div className="detail-card" style={{ borderLeft: '4px solid #ff9500' }}>
              <h3>↩️ Return Request</h3>
              <div className="info-list">
                <div className="info-row">
                  <span>Status:</span>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '600',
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
                      order.returnRequest.status === 'rejected' ? '#721c24' : '#6c757d'
                  }}>
                    {order.returnRequest.status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </span>
                </div>
                <div className="info-row">
                  <span>Reason:</span>
                  <strong>{order.returnRequest.reason}</strong>
                </div>
                {order.returnRequest.requestedAt && (
                  <div className="info-row">
                    <span>Requested On:</span>
                    <strong>{new Date(order.returnRequest.requestedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                  </div>
                )}
                {order.returnRequest.processedAt && (
                  <div className="info-row">
                    <span>Processed On:</span>
                    <strong>{new Date(order.returnRequest.processedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                  </div>
                )}
                {order.returnRequest.refundedAt && (
                  <div className="info-row">
                    <span>Refunded On:</span>
                    <strong>{new Date(order.returnRequest.refundedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                  </div>
                )}
                {order.returnRequest.sellerNotes && (
                  <div className="info-row">
                    <span>Seller Notes:</span>
                    <strong>{order.returnRequest.sellerNotes}</strong>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Shipping Address */}
          <div className="detail-card">
            <h3>Shipping Address</h3>
            <div className="address-content">
              {order.shippingAddress?.fullName && <p><strong>{order.shippingAddress.fullName}</strong></p>}
              <p>{order.shippingAddress?.addressLine1 || order.shippingAddress?.street}</p>
              {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
              {order.shippingAddress?.phone && <p>Phone: {order.shippingAddress.phone}</p>}
            </div>
          </div>
        </div>

        {/* Items Ordered */}
        <div className="detail-card items-card">
          <h3>Items Ordered</h3>
          <div className="items-list">
            {order.items?.map((item, index) => (
              <div key={index} className="item-row">
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p>Quantity: {item.quantity} × ₹{item.price}</p>
                </div>
                <div className="item-total">₹{(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="pricing-summary">
            <div className="price-row">
              <span>Subtotal</span>
              <span>₹{order.pricing?.subtotal?.toFixed(2)}</span>
            </div>
            <div className="price-row">
              <span>GST (18%)</span>
              <span>₹{order.pricing?.gst?.toFixed(2)}</span>
            </div>
            <div className="price-row">
              <span>Shipping Charges</span>
              <span>{order.pricing?.shippingCharges === 0 ? 'FREE' : `₹${order.pricing?.shippingCharges?.toFixed(2)}`}</span>
            </div>
            <div className="price-row total">
              <span>Total Amount</span>
              <span>₹{order.pricing?.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Cancel Order</h3>
            <p>Please provide a reason for cancellation:</p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              rows="4"
            />
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowCancelModal(false)}>Close</button>
              <button className="btn-danger" onClick={handleCancelOrder}>Confirm Cancellation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
