import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import notificationService from '../utils/notifications';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
      setLoading(false);
      
      // Show notification after order is placed
      if (data.order) {
        await notificationService.notifyOrderPlaced(
          orderId, 
          data.order.totalAmount || data.order.subtotal
        );
      }
    } catch (err) {
      setError('Failed to load order details');
      setLoading(false);
    }
  };

  const downloadInvoice = async () => {
    try {
      const response = await api.get(`/invoices/order/${orderId}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order.orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Failed to download invoice:', err);
    }
  };

  if (loading) return <div className="container"><div className="loading">Loading order details...</div></div>;
  if (error) return <div className="container"><div className="error-message">{error}</div></div>;
  if (!order) return null;

  return (
    <div className="order-success-page">
      <div className="container">
        <div className="success-header">
          <div className="success-icon">✓</div>
          <h1>Order Placed Successfully!</h1>
          <p className="order-number">Order ID: <strong>{order.orderId}</strong></p>
          <p className="success-message">Thank you for your purchase. We'll send you a confirmation email shortly.</p>
        </div>

        <div className="order-details-card">
          <div className="card-header">
            <h2>Order Details</h2>
            <button className="btn-download" onClick={downloadInvoice}>
              📥 Download Invoice
            </button>
          </div>

          <div className="order-info-grid">
            <div className="info-item">
              <label>Order Status</label>
              <span className={`status-badge status-${order.orderStatus}`}>
                {order.orderStatus.toUpperCase()}
              </span>
            </div>
            <div className="info-item">
              <label>Payment Method</label>
              <span>{order.paymentInfo?.method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
            </div>
            <div className="info-item">
              <label>Order Date</label>
              <span>{new Date(order.createdAt).toLocaleDateString('en-IN', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}</span>
            </div>
            <div className="info-item">
              <label>Total Amount</label>
              <span className="amount">₹{order.pricing?.total?.toFixed(2)}</span>
            </div>
          </div>

          <div className="shipping-address">
            <h3>Shipping Address</h3>
            <p>
              {order.shippingAddress?.fullName && <>{order.shippingAddress.fullName}<br /></>}
              {order.shippingAddress?.addressLine1 || order.shippingAddress?.street}<br />
              {order.shippingAddress?.addressLine2 && <>{order.shippingAddress.addressLine2}<br /></>}
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
              {order.shippingAddress?.phone && <><br />Phone: {order.shippingAddress.phone}</>}
            </p>
          </div>

          <div className="order-items">
            <h3>Items Ordered</h3>
            <div className="items-list">
              {order.items?.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-info">
                    <h4>{item.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                  <div className="item-price">₹{(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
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
              <span>Shipping</span>
              <span>{order.pricing?.shippingCharges === 0 ? 'FREE' : `₹${order.pricing?.shippingCharges?.toFixed(2)}`}</span>
            </div>
            <div className="price-row total">
              <span>Total</span>
              <span>₹{order.pricing?.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button className="btn-secondary" onClick={() => navigate('/my-orders')}>
            View All Orders
          </button>
          <button className="btn-primary" onClick={() => navigate('/products')}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
