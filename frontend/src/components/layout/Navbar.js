import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${searchQuery}`;
    }
  };

  const categories = [
    'Sparklers',
    'Ground Chakkars',
    'Aerial Fireworks',
    'Sound Crackers',
    'Kids Special',
    'Eco-Friendly',
    'Gift Boxes',
    'Family Packs'
  ];

  return (
    <nav className="navbar">
      <div className="navbar-top">
        <div className="container">
          <div className="navbar-top-content">
            <Link to="/" className="navbar-logo">
              Fire<span>Store</span>
            </Link>

            <div className="navbar-search">
              <form className="search-form" onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search for fireworks, sparklers, gift boxes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit">Search</button>
              </form>
            </div>

            <div className="navbar-actions">
              {user ? (
                <>
                  <Link to="/profile" className="navbar-link">
                    {user.name?.split(' ')[0]}
                  </Link>
                  <Link to="/cart" className="navbar-link">
                    Cart
                    {getCartCount() > 0 && (
                      <span className="cart-badge">{getCartCount()}</span>
                    )}
                  </Link>
                  {user.role === 'seller' && (
                    <Link to="/seller/dashboard" className="navbar-link">
                      Seller Dashboard
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="navbar-link">
                      Admin
                    </Link>
                  )}
                  <button onClick={logout} className="navbar-link">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="navbar-link">
                    Sign in
                  </Link>
                  <Link to="/register" className="navbar-link primary">
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="navbar-bottom">
        <div className="container">
          <div className="navbar-categories">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/products?category=${category.toLowerCase().replace(' ', '-')}`}
                className="category-link"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
