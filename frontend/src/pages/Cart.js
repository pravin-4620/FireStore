import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, loading, updateCartItem, removeFromCart, getCartTotal } = useCart();
  const [updating, setUpdating] = useState({});

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8080';
    return `${baseUrl}${imagePath}`;
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdating(prev => ({ ...prev, [itemId]: true }));
    try {
      await updateCartItem(itemId, newQuantity);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update quantity');
    } finally {
      setUpdating(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const handleRemove = async (itemId) => {
    if (!window.confirm('Remove this item from cart?')) return;
    
    try {
      await removeFromCart(itemId);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove item');
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>Loading cart...</div>;
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some products to get started!</p>
            <Link to="/products" className="btn btn-primary btn-large">Shop Now</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Shopping Cart</h1>
        
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div key={item._id} className="cart-item">
                <Link to={`/products/${item.product._id}`} className="item-image">
                  {item.product.images && item.product.images[0] ? (
                    <img src={getImageUrl(item.product.images[0].url || item.product.images[0])} alt={item.product.name} />
                  ) : (
                    <div className="no-image">🎆</div>
                  )}
                </Link>
                
                <div className="item-details">
                  <Link to={`/products/${item.product._id}`}>
                    <h3>{item.product.name}</h3>
                  </Link>
                  <p className="item-category">{item.product.category}</p>
                  <p className="item-price">₹{item.product.price}</p>
                  {item.product.stock < 10 && item.product.stock > 0 && (
                    <p className="stock-warning">Only {item.product.stock} left in stock</p>
                  )}
                  {item.product.stock === 0 && (
                    <p className="out-of-stock">Out of stock</p>
                  )}
                </div>

                <div className="item-actions">
                  <div className="quantity-controls">
                    <button
                      onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updating[item._id]}
                    >
                      −
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock || updating[item._id]}
                    >
                      +
                    </button>
                  </div>
                  
                  <div className="item-total">
                    <span className="label">Subtotal:</span>
                    <span className="amount">₹{item.quantity * item.product.price}</span>
                  </div>

                  <button
                    className="btn-remove"
                    onClick={() => handleRemove(item._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            
            <div className="summary-row">
              <span>Items ({cart.items.reduce((sum, item) => sum + item.quantity, 0)})</span>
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

            <button
              className="btn btn-primary btn-large btn-block"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>

            <Link to="/products" className="continue-shopping">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
