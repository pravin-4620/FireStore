/**
 * Notification Service
 * Handles sending notifications to users and sellers
 */

const sendNotification = (io, userId, notification) => {
  if (io) {
    io.to(userId).emit('notification', notification);
  }
};

const notifyOrderPlaced = (io, sellerId, order) => {
  const notification = {
    type: 'new_order',
    title: '🔔 New Order Received!',
    message: `New order #${order.orderId || order._id.toString().slice(-8)} - ₹${order.pricing?.total || order.totalAmount}`,
    orderId: order._id,
    timestamp: new Date()
  };
  
  sendNotification(io, sellerId, notification);
};

const notifyOrderConfirmed = (io, userId, order) => {
  const notification = {
    type: 'order_confirmed',
    title: '✅ Order Confirmed',
    message: `Your order #${order.orderId || order._id.toString().slice(-8)} has been confirmed`,
    orderId: order._id,
    timestamp: new Date()
  };
  
  sendNotification(io, userId, notification);
};

const notifyOrderShipped = (io, userId, order, trackingId) => {
  const notification = {
    type: 'order_shipped',
    title: '📦 Order Shipped',
    message: `Your order #${order.orderId || order._id.toString().slice(-8)} has been shipped${trackingId ? `. Tracking: ${trackingId}` : ''}`,
    orderId: order._id,
    trackingId,
    timestamp: new Date()
  };
  
  sendNotification(io, userId, notification);
};

const notifyOrderDelivered = (io, userId, order) => {
  const notification = {
    type: 'order_delivered',
    title: '✨ Order Delivered!',
    message: `Your order #${order.orderId || order._id.toString().slice(-8)} has been delivered`,
    orderId: order._id,
    timestamp: new Date()
  };
  
  sendNotification(io, userId, notification);
};

const notifyPaymentReceived = (io, sellerId, order, amount) => {
  const notification = {
    type: 'payment_received',
    title: '💰 Payment Received',
    message: `Payment of ₹${amount} received for order #${order.orderId || order._id.toString().slice(-8)}`,
    orderId: order._id,
    amount,
    timestamp: new Date()
  };
  
  sendNotification(io, sellerId, notification);
};

const notifyLowStock = (io, sellerId, product) => {
  const notification = {
    type: 'low_stock',
    title: '⚠️ Low Stock Alert',
    message: `${product.name} is running low. Only ${product.stock} units left.`,
    productId: product._id,
    stock: product.stock,
    timestamp: new Date()
  };
  
  sendNotification(io, sellerId, notification);
};

module.exports = {
  sendNotification,
  notifyOrderPlaced,
  notifyOrderConfirmed,
  notifyOrderShipped,
  notifyOrderDelivered,
  notifyPaymentReceived,
  notifyLowStock
};
