/**
 * Notification Utility
 * Handles browser push notifications for Fire Store
 */

class NotificationService {
  constructor() {
    this.permission = Notification.permission;
  }

  /**
   * Request notification permission from user
   */
  async requestPermission() {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    if (this.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      return permission === 'granted';
    }

    return false;
  }

  /**
   * Show a notification
   * @param {string} title - Notification title
   * @param {object} options - Notification options
   */
  async show(title, options = {}) {
    // Request permission if not already granted
    if (this.permission !== 'granted') {
      const granted = await this.requestPermission();
      if (!granted) {
        console.warn('Notification permission not granted');
        return null;
      }
    }

    const defaultOptions = {
      icon: '/logo192.png',
      badge: '/logo192.png',
      vibrate: [200, 100, 200],
      requireInteraction: false,
      ...options
    };

    try {
      return new Notification(title, defaultOptions);
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  /**
   * Show order placed notification
   */
  async notifyOrderPlaced(orderId, total) {
    return this.show('🎉 Order Placed Successfully!', {
      body: `Order #${orderId.slice(-8)} has been placed. Total: ₹${total}`,
      tag: `order-${orderId}`,
      requireInteraction: true,
      data: { orderId, type: 'order_placed' }
    });
  }

  /**
   * Show order confirmed notification
   */
  async notifyOrderConfirmed(orderId) {
    return this.show('✅ Order Confirmed', {
      body: `Your order #${orderId.slice(-8)} has been confirmed by the seller.`,
      tag: `order-${orderId}`,
      data: { orderId, type: 'order_confirmed' }
    });
  }

  /**
   * Show order shipped notification
   */
  async notifyOrderShipped(orderId, trackingId) {
    return this.show('📦 Order Shipped', {
      body: `Your order #${orderId.slice(-8)} has been shipped. ${trackingId ? `Tracking: ${trackingId}` : ''}`,
      tag: `order-${orderId}`,
      requireInteraction: true,
      data: { orderId, trackingId, type: 'order_shipped' }
    });
  }

  /**
   * Show order delivered notification
   */
  async notifyOrderDelivered(orderId) {
    return this.show('✨ Order Delivered!', {
      body: `Your order #${orderId.slice(-8)} has been delivered. Enjoy your fireworks!`,
      tag: `order-${orderId}`,
      requireInteraction: true,
      data: { orderId, type: 'order_delivered' }
    });
  }

  /**
   * Show new order notification for sellers
   */
  async notifyNewOrder(orderId, customerName, total) {
    return this.show('🔔 New Order Received!', {
      body: `New order #${orderId.slice(-8)} from ${customerName}. Total: ₹${total}`,
      tag: `seller-order-${orderId}`,
      requireInteraction: true,
      data: { orderId, customerName, total, type: 'new_order' }
    });
  }

  /**
   * Show low stock notification for sellers
   */
  async notifyLowStock(productName, stock) {
    return this.show('⚠️ Low Stock Alert', {
      body: `${productName} is running low. Only ${stock} units left.`,
      tag: `low-stock-${productName}`,
      data: { productName, stock, type: 'low_stock' }
    });
  }

  /**
   * Show payment received notification for sellers
   */
  async notifyPaymentReceived(orderId, amount) {
    return this.show('💰 Payment Received', {
      body: `Payment of ₹${amount} received for order #${orderId.slice(-8)}`,
      tag: `payment-${orderId}`,
      data: { orderId, amount, type: 'payment_received' }
    });
  }

  /**
   * Check if notifications are supported
   */
  isSupported() {
    return 'Notification' in window;
  }

  /**
   * Get current permission status
   */
  getPermission() {
    return this.permission;
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export default notificationService;
