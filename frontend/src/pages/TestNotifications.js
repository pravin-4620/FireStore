import React, { useState } from 'react';
import notificationService from '../utils/notifications';

const TestNotifications = () => {
  const [permission, setPermission] = useState(notificationService.getPermission());

  const handleRequestPermission = async () => {
    const granted = await notificationService.requestPermission();
    setPermission(notificationService.getPermission());
    alert(granted ? 'Permission granted!' : 'Permission denied');
  };

  const testNotifications = {
    orderPlaced: () => notificationService.notifyOrderPlaced('TEST12345', 1299),
    orderConfirmed: () => notificationService.notifyOrderConfirmed('TEST12345'),
    orderShipped: () => notificationService.notifyOrderShipped('TEST12345', 'TRACK123'),
    orderDelivered: () => notificationService.notifyOrderDelivered('TEST12345'),
    newOrder: () => notificationService.notifyNewOrder('TEST12345', 'John Doe', 1299),
    lowStock: () => notificationService.notifyLowStock('Test Fireworks', 5),
    paymentReceived: () => notificationService.notifyPaymentReceived('TEST12345', 1299),
    custom: () => notificationService.show('Custom Test', {
      body: 'This is a custom notification',
      requireInteraction: true
    })
  };

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🔔 Notification Testing Page</h1>
      
      <div style={{ marginBottom: '30px', padding: '20px', background: '#f0f0f0', borderRadius: '8px' }}>
        <h3>Permission Status: {permission}</h3>
        {permission !== 'granted' && (
          <button 
            onClick={handleRequestPermission}
            style={{
              padding: '10px 20px',
              background: '#0071e3',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Request Notification Permission
          </button>
        )}
      </div>

      {permission === 'granted' && (
        <div style={{ display: 'grid', gap: '15px' }}>
          <h2>Test Customer Notifications:</h2>
          <button onClick={testNotifications.orderPlaced} style={buttonStyle}>
            🎉 Test Order Placed
          </button>
          <button onClick={testNotifications.orderConfirmed} style={buttonStyle}>
            ✅ Test Order Confirmed
          </button>
          <button onClick={testNotifications.orderShipped} style={buttonStyle}>
            📦 Test Order Shipped
          </button>
          <button onClick={testNotifications.orderDelivered} style={buttonStyle}>
            ✨ Test Order Delivered
          </button>

          <h2 style={{ marginTop: '30px' }}>Test Seller Notifications:</h2>
          <button onClick={testNotifications.newOrder} style={buttonStyle}>
            🔔 Test New Order
          </button>
          <button onClick={testNotifications.lowStock} style={buttonStyle}>
            ⚠️ Test Low Stock Alert
          </button>
          <button onClick={testNotifications.paymentReceived} style={buttonStyle}>
            💰 Test Payment Received
          </button>

          <h2 style={{ marginTop: '30px' }}>Custom:</h2>
          <button onClick={testNotifications.custom} style={buttonStyle}>
            🔔 Test Custom Notification
          </button>
        </div>
      )}

      {permission === 'denied' && (
        <div style={{ padding: '20px', background: '#ffebee', borderRadius: '8px', color: '#c62828' }}>
          <p><strong>Notifications are blocked.</strong></p>
          <p>To enable notifications:</p>
          <ul>
            <li>Click the lock icon in the address bar</li>
            <li>Find "Notifications" and change to "Allow"</li>
            <li>Refresh this page</li>
          </ul>
        </div>
      )}
    </div>
  );
};

const buttonStyle = {
  padding: '12px 24px',
  background: '#0071e3',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '16px',
  transition: 'all 0.2s'
};

export default TestNotifications;
