import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-section">
            <h3>Shop</h3>
            <ul>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/products?category=sparklers">Sparklers</Link></li>
              <li><Link to="/products?category=eco-friendly">Eco-Friendly</Link></li>
              <li><Link to="/products?category=gift-boxes">Gift Boxes</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>For Business</h3>
            <ul>
              <li><Link to="/seller/register">Become a Seller</Link></li>
              <li><Link to="/seller/dashboard">Seller Dashboard</Link></li>
              <li><Link to="/bulk-orders">Bulk Orders</Link></li>
              <li><Link to="/wholesale">Wholesale</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Support</h3>
            <ul>
              <li><Link to="/help">Help Center</Link></li>
              <li><Link to="/shipping">Shipping Info</Link></li>
              <li><Link to="/returns">Returns</Link></li>
              <li><Link to="/safety">Safety Guide</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Account</h3>
            <ul>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/my-orders">Orders</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2025 FireStore. All rights reserved. | Premium Online Fireworks Shopping Platform</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
