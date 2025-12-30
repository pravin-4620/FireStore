import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India'
    },
    paymentMethod: 'cod'
  });

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    if (!cart || !cart.items || cart.items.length === 0) {
      setError('Your cart is empty. Please add items to proceed.');
    }
  }, [cart]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('shipping.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        shippingAddress: { ...formData.shippingAddress, [field]: value }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate shipping address
    const { street, city, state, pincode } = formData.shippingAddress;
    if (!street || !city || !state || !pincode) {
      setError('Please fill in all shipping address fields');
      return;
    }

    if (formData.paymentMethod === 'cod') {
      await handleCODOrder();
    } else {
      await handleOnlinePayment();
    }
  };

  const handleCODOrder = async () => {
    setLoading(true);

    try {
      const orderData = {
        items: cart.items.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price
        })),
        shippingAddress: {
          addressLine1: formData.shippingAddress.street,
          city: formData.shippingAddress.city,
          state: formData.shippingAddress.state,
          pincode: formData.shippingAddress.pincode,
          country: formData.shippingAddress.country
        },
        paymentInfo: {
          method: 'cod',
          status: 'pending'
        }
      };

      const { data } = await api.post('/orders', orderData);
      await clearCart();
      navigate(`/order-success/${data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleOnlinePayment = async () => {
    setLoading(true);

    try {
      // First create the order
      const orderData = {
        items: cart.items.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.product.price
        })),
        shippingAddress: {
          addressLine1: formData.shippingAddress.street,
          city: formData.shippingAddress.city,
          state: formData.shippingAddress.state,
          pincode: formData.shippingAddress.pincode,
          country: formData.shippingAddress.country
        },
        paymentInfo: {
          method: 'online',
          status: 'pending'
        }
      };

      const { data: orderResponse } = await api.post('/orders', orderData);
      const orderId = orderResponse.order._id;
      const amount = getCartTotal();

      // Create Razorpay order
      const { data: paymentData } = await api.post('/payments/create-order', {
        orderId,
        amount
      });

      if (!paymentData.success) {
        throw new Error(paymentData.message || 'Failed to create payment order');
      }

      setLoading(false);
      setPaymentProcessing(true);

      // Initialize Razorpay
      const options = {
        key: paymentData.key_id,
        amount: paymentData.order.amount,
        currency: paymentData.order.currency,
        name: 'Fire Store',
        description: `Order #${orderId}`,
        order_id: paymentData.order.id,
        handler: async function (response) {
          await handlePaymentSuccess(response, orderId);
        },
        modal: {
          ondismiss: function() {
            setPaymentProcessing(false);
            setError('Payment cancelled. You can try again or choose COD.');
          }
        },
        prefill: {
          email: localStorage.getItem('userEmail') || '',
          contact: localStorage.getItem('userPhone') || ''
        },
        theme: {
          color: '#0071e3'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        setPaymentProcessing(false);
        setError(`Payment failed: ${response.error.description}`);
      });

      razorpay.open();
    } catch (err) {
      setLoading(false);
      setPaymentProcessing(false);
      setError(err.response?.data?.message || err.message || 'Failed to initiate payment');
    }
  };

  const handlePaymentSuccess = async (paymentResponse, orderId) => {
    try {
      // Verify payment
      const { data } = await api.post('/payments/verify', {
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_payment_id: paymentResponse.razorpay_payment_id,
        razorpay_signature: paymentResponse.razorpay_signature,
        orderId
      });

      if (data.success) {
        await clearCart();
        setPaymentProcessing(false);
        navigate(`/order-success/${orderId}`);
      } else {
        throw new Error(data.message || 'Payment verification failed');
      }
    } catch (err) {
      setPaymentProcessing(false);
      setError(err.response?.data?.message || 'Payment verification failed. Please contact support.');
    }
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="checkout-layout">
          <div className="checkout-form">
            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h2>Shipping Address</h2>
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Street Address *</label>
                    <input
                      type="text"
                      name="shipping.street"
                      value={formData.shippingAddress.street}
                      onChange={handleChange}
                      required
                      placeholder="House no, Building name, Street"
                    />
                  </div>
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      name="shipping.city"
                      value={formData.shippingAddress.city}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>State *</label>
                    <input
                      type="text"
                      name="shipping.state"
                      value={formData.shippingAddress.state}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Pincode *</label>
                    <input
                      type="text"
                      name="shipping.pincode"
                      value={formData.shippingAddress.pincode}
                      onChange={handleChange}
                      required
                      pattern="[0-9]{6}"
                      placeholder="6-digit pincode"
                    />
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      name="shipping.country"
                      value={formData.shippingAddress.country}
                      onChange={handleChange}
                      disabled
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h2>Payment Method</h2>
                <div className="payment-options">
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleChange}
                    />
                    <div className="option-content">
                      <strong>Cash on Delivery</strong>
                      <p>Pay when you receive your order</p>
                    </div>
                  </label>
                  <label className="payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={formData.paymentMethod === 'online'}
                      onChange={handleChange}
                    />
                    <div className="option-content">
                      <strong>Online Payment</strong>
                      <p>Pay securely using Razorpay</p>
                    </div>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-large btn-block"
                disabled={loading || paymentProcessing}
              >
                {loading ? 'Creating Order...' : 
                 paymentProcessing ? 'Processing Payment...' : 
                 formData.paymentMethod === 'cod' ? 'Place Order' : 'Proceed to Payment'}
              </button>
              
              {paymentProcessing && (
                <div className="payment-processing-info">
                  <p>⏳ Please complete the payment in the Razorpay window</p>
                  <p style={{ fontSize: '14px', color: '#666' }}>
                    Do not close this page or press the back button
                  </p>
                </div>
              )}
            </form>
          </div>

          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="summary-items">
              {cart.items.map((item) => (
                <div key={item._id} className="summary-item">
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>₹{item.product.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{getCartTotal()}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="free">FREE</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>₹{getCartTotal()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
