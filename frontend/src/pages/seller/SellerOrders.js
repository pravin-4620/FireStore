import React, { useState, useContext, useEffect } from 'react';
import { SellerContext } from '../../context/SellerContext';
import './SellerPages.css';

const SellerOrders = () => {
  const { api } = useContext(SellerContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [updateMessage, setUpdateMessage] = useState('');
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);

  useEffect(() => {
    fetchOrders();
    
    // Auto-refresh orders every 15 seconds to stay in sync
    const interval = setInterval(() => {
      fetchOrders();
    }, 15000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/sellers/orders/');
      setOrders(data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      setUpdateMessage('');
      const response = await api.put(`/sellers/orders/${orderId}/status`, { status: newStatus });
      
      if (response.data.success) {
        setUpdateMessage('Order status updated successfully!');
        // Update the local state immediately
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === orderId 
              ? { ...order, orderStatus: newStatus }
              : order
          )
        );
        
        // Clear message after 3 seconds
        setTimeout(() => setUpdateMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      setUpdateMessage('Failed to update order status: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setUpdateMessage(''), 5000);
    }
  };

  const handleReturnStatusUpdate = async (orderId, returnStatus, notes = '') => {
    try {
      setUpdateMessage('');
      const response = await api.put(`/sellers/orders/${orderId}/status`, { 
        status: returnStatus,
        notes: notes
      });
      
      if (response.data.success) {
        setUpdateMessage('Return status updated successfully!');
        // Update the local state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === orderId 
              ? { ...order, returnRequest: { ...order.returnRequest, status: returnStatus } }
              : order
          )
        );
        
        setShowReturnModal(false);
        setSelectedReturn(null);
        setTimeout(() => setUpdateMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error updating return status:', error);
      setUpdateMessage('Failed to update return status: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setUpdateMessage(''), 5000);
    }
  };

  const openReturnModal = (order) => {
    setSelectedReturn(order);
    setShowReturnModal(true);
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => (order.orderStatus || order.status) === filterStatus);

  // Get orders with pending return requests
  const pendingReturns = orders.filter(order => 
    order.returnRequest?.requested && order.returnRequest?.status === 'pending'
  );

  // Get orders with pending cancel requests
  const pendingCancels = orders.filter(order => 
    order.cancelRequest?.requested && 
    !order.cancelRequest?.approved && 
    !order.cancelRequest?.rejected && 
    (order.orderStatus || order.status) !== 'cancelled'
  );

  const handleCancelApproval = async (orderId, approve, reason = '') => {
    try {
      setUpdateMessage('');
      const response = await api.put(`/sellers/orders/${orderId}/cancel-response`, {
        approve,
        reason
      });
      
      if (response.data.success) {
        // Update local state immediately to hide the cancel request box
        setOrders(prevOrders => prevOrders.map(order => 
          order._id === orderId 
            ? {
                ...order, 
                cancelRequest: {
                  ...order.cancelRequest,
                  approved: approve ? true : order.cancelRequest?.approved,
                  rejected: !approve ? true : order.cancelRequest?.rejected,
                  rejectionReason: !approve ? reason : order.cancelRequest?.rejectionReason
                },
                orderStatus: approve ? 'cancelled' : order.orderStatus
              }
            : order
        ));
        
        setUpdateMessage(approve ? 'Cancel request approved' : 'Cancel request rejected');
        
        // Fetch fresh data immediately to ensure sync
        await fetchOrders();
        
        setTimeout(() => setUpdateMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error processing cancel request:', error);
      setUpdateMessage('Failed to process cancel request');
      setTimeout(() => setUpdateMessage(''), 5000);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading orders...</div>;
  }

  return (
    <div className="seller-page" style={{ padding: '40px 24px', minHeight: 'calc(100vh - 70px)' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div className="page-header" style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '40px', fontWeight: '700', margin: '0 0 8px 0' }}>📋 Order Management</h1>
          <p style={{ color: '#86868b', margin: 0, fontSize: '17px' }}>{orders.length} order{orders.length !== 1 ? 's' : ''} found</p>
        </div>

        {updateMessage && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            backgroundColor: updateMessage.toLowerCase().includes('success') || updateMessage.toLowerCase().includes('approved') || updateMessage.toLowerCase().includes('rejected') ? '#d4edda' : '#f8d7da',
            color: updateMessage.toLowerCase().includes('success') || updateMessage.toLowerCase().includes('approved') || updateMessage.toLowerCase().includes('rejected') ? '#155724' : '#721c24',
            border: `1px solid ${updateMessage.toLowerCase().includes('success') || updateMessage.toLowerCase().includes('approved') || updateMessage.toLowerCase().includes('rejected') ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {updateMessage}
          </div>
        )}

        {/* Pending Returns Alert */}
        {pendingReturns.length > 0 && (
          <div style={{
            padding: '16px 20px',
            borderRadius: '12px',
            marginBottom: '24px',
            backgroundColor: '#fff3cd',
            color: '#856404',
            border: '1px solid #ffeaa7',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px', fontWeight: 'bold' }}>R</span>
            <div>
              <strong>{pendingReturns.length} Pending Return Request{pendingReturns.length !== 1 ? 's' : ''}</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
                Customer{pendingReturns.length !== 1 ? 's have' : ' has'} requested return{pendingReturns.length !== 1 ? 's' : ''}. Review and process them.
              </p>
            </div>
          </div>
        )}

        {/* Pending Cancel Requests Alert */}
        {pendingCancels.length > 0 && (
          <div style={{
            padding: '16px 20px',
            borderRadius: '12px',
            marginBottom: '24px',
            backgroundColor: '#ffe5e5',
            color: '#c41e3a',
            border: '1px solid #ffcccc',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px', fontWeight: 'bold' }}>!</span>
            <div>
              <strong>{pendingCancels.length} Pending Cancel Request{pendingCancels.length !== 1 ? 's' : ''}</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '14px' }}>
                Customer{pendingCancels.length !== 1 ? 's have' : ' has'} requested order cancellation{pendingCancels.length !== 1 ? 's' : ''}. Review below.
              </p>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="status-filter" style={{ marginRight: '10px' }}>Filter:</label>
          <select 
            id="status-filter"
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #d2d2d7', borderRadius: '8px' }}
          >
            <option value="all">All Orders</option>
            <option value="ordered">Ordered</option>
            <option value="confirmed">Confirmed</option>
            <option value="packed">Packed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {filteredOrders.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #d2d2d7' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Order ID</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Customer</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Items</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id} style={{ borderBottom: '1px solid #f2f2f7' }}>
                      <td style={{ padding: '12px' }}>#{order._id.slice(-6)}</td>
                      <td style={{ padding: '12px' }}>{order.user?.name || order.customer?.name || 'Unknown'}</td>
                      <td style={{ padding: '12px' }}>{order.items?.length || 0} item(s)</td>
                      <td style={{ padding: '12px' }}>₹{(order.totalAmount || order.total || 0).toFixed(2)}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: 
                            (order.orderStatus || order.status) === 'delivered' ? '#34c759' : 
                            (order.orderStatus || order.status) === 'shipped' ? '#0071e3' :
                            (order.orderStatus || order.status) === 'packed' ? '#5e5ce6' :
                            (order.orderStatus || order.status) === 'confirmed' ? '#30d158' :
                            (order.orderStatus || order.status) === 'cancelled' ? '#ff3b30' :
                            (order.orderStatus || order.status) === 'ordered' ? '#ff9500' : '#86868b',
                          color: 'white'
                        }}>
                          {((order.orderStatus || order.status) || 'ordered').charAt(0).toUpperCase() + ((order.orderStatus || order.status) || 'ordered').slice(1)}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '12px' }}>
                        {/* Cancel Request Display */}
                        {order.cancelRequest?.requested && !order.cancelRequest.approved && !order.cancelRequest.rejected && (order.orderStatus || order.status) !== 'cancelled' && (
                          <div style={{ marginBottom: '12px' }}>
                            <div style={{ 
                              padding: '10px 12px', 
                              backgroundColor: '#ffe5e5',
                              borderRadius: '8px',
                              fontSize: '13px',
                              border: '1px solid #ffcccc',
                              marginBottom: '8px'
                            }}>
                              <strong style={{ color: '#c41e3a' }}>Cancel Request</strong>
                              <div style={{ marginTop: '6px', color: '#666' }}>
                                <strong>Reason:</strong> {order.cancelRequest.reason}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={() => handleCancelApproval(order._id, true)}
                                style={{
                                  flex: 1,
                                  padding: '8px 12px',
                                  backgroundColor: '#34c759',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  cursor: 'pointer',
                                  fontWeight: '500'
                                }}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleCancelApproval(order._id, false)}
                                style={{
                                  flex: 1,
                                  padding: '8px 12px',
                                  backgroundColor: '#ff3b30',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '8px',
                                  fontSize: '13px',
                                  cursor: 'pointer',
                                  fontWeight: '500'
                                }}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        )}
                        
                        {/* Return Request Display - Only show when pending */}
                        {order.returnRequest?.requested && order.returnRequest.status === 'pending' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ 
                              padding: '6px 10px', 
                              backgroundColor: '#fff3cd',
                              borderRadius: '6px',
                              fontSize: '12px',
                              border: '1px solid #ffeaa7'
                            }}>
                              <strong>Return Request:</strong>
                              <div style={{ marginTop: '4px' }}>{order.returnRequest.reason}</div>
                              <div style={{ marginTop: '4px', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                Status: PENDING
                              </div>
                            </div>
                            <button
                              onClick={() => openReturnModal(order)}
                              style={{
                                padding: '8px 12px',
                                backgroundColor: '#0071e3',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '13px',
                                cursor: 'pointer',
                                fontWeight: '500'
                              }}
                            >
                              Process Return
                            </button>
                          </div>
                        ) : order.returnRequest?.requested && order.returnRequest.status !== 'pending' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <select 
                                value={order.returnRequest.status}
                                onChange={(e) => handleReturnStatusUpdate(order._id, e.target.value)}
                                disabled={order.returnRequest.status === 'refunded'}
                                style={{ 
                                  padding: '8px 12px', 
                                  border: '1px solid #d2d2d7', 
                                  borderRadius: '8px', 
                                  fontSize: '13px',
                                  backgroundColor: order.returnRequest.status === 'refunded' ? '#f5f5f7' : 'white',
                                  cursor: order.returnRequest.status === 'refunded' ? 'not-allowed' : 'pointer'
                                }}
                              >
                                <option value="approved">Approved</option>
                                <option value="picked-up">Picked Up</option>
                                <option value="inspected">Inspected</option>
                                <option value="refunded">Refunded</option>
                              </select>
                          </div>
                        ) : (
                          <select 
                            value={order.orderStatus || order.status}
                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                            disabled={(order.orderStatus || order.status) === 'cancelled' || order.paymentInfo?.method === 'cod'}
                            style={{ 
                              padding: '10px 16px', 
                              border: '1px solid #d2d2d7', 
                              borderRadius: '10px', 
                              fontSize: '14px',
                              backgroundColor: (order.orderStatus || order.status) === 'cancelled' || order.paymentInfo?.method === 'cod' ? '#f5f5f7' : 'white',
                              cursor: (order.orderStatus || order.status) === 'cancelled' || order.paymentInfo?.method === 'cod' ? 'not-allowed' : 'pointer',
                              fontWeight: '500',
                              color: (order.orderStatus || order.status) === 'cancelled' || order.paymentInfo?.method === 'cod' ? '#86868b' : '#1d1d1f',
                              minWidth: '140px'
                            }}
                          >
                            <option value="ordered">Ordered</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="packed">Packed</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#86868b' }}>
              <p>No {filterStatus !== 'all' ? filterStatus : ''} orders found.</p>
            </div>
          )}

        {/* Return Processing Modal */}
        {showReturnModal && selectedReturn && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '32px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
            }}>
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '20px' }}>
                Process Return Request
              </h2>
              
              <div style={{ marginBottom: '20px' }}>
                <p><strong>Order ID:</strong> #{selectedReturn._id.slice(-6)}</p>
                <p><strong>Customer:</strong> {selectedReturn.user?.name || 'Unknown'}</p>
                <p><strong>Reason:</strong> {selectedReturn.returnRequest.reason}</p>
                <p><strong>Amount:</strong> ₹{(selectedReturn.totalAmount || selectedReturn.total || 0).toFixed(2)}</p>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  onClick={() => handleReturnStatusUpdate(selectedReturn._id, 'approved')}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    backgroundColor: '#34c759',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Approve Return
                </button>
                <button
                  onClick={() => handleReturnStatusUpdate(selectedReturn._id, 'rejected', 'Return rejected by seller')}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    backgroundColor: '#ff3b30',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Reject Return
                </button>
              </div>

              <button
                onClick={() => {
                  setShowReturnModal(false);
                  setSelectedReturn(null);
                }}
                style={{
                  width: '100%',
                  marginTop: '12px',
                  padding: '12px 24px',
                  backgroundColor: '#f5f5f7',
                  color: '#1d1d1f',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOrders;
