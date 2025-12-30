import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching featured products
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const categories = [
    { id: 1, name: 'Sparklers', image: '✨', color: '#ff9500' },
    { id: 2, name: 'Ground Chakkars', image: '🎡', color: '#ff3b30' },
    { id: 3, name: 'Aerial Fireworks', image: '🎆', color: '#0071e3' },
    { id: 4, name: 'Sound Crackers', image: '💥', color: '#30d158' },
    { id: 5, name: 'Family Packs', image: '🎁', color: '#bf5af2' },
    { id: 6, name: 'Eco-Friendly', image: '🌱', color: '#00c853' },
    { id: 7, name: 'Kids Special', image: '👶', color: '#ff2d55' },
    { id: 8, name: 'Gift Boxes', image: '🎀', color: '#5e5ce6' },
  ];

  const featuredProducts = [
    { id: 1, name: 'Premium Sparkler Collection', price: 299, image: '✨', tag: 'Popular' },
    { id: 2, name: 'Family Celebration Pack', price: 1499, image: '🎊', tag: 'Bestseller' },
    { id: 3, name: 'Eco-Friendly Green Set', price: 899, image: '🌿', tag: 'Eco' },
    { id: 4, name: 'Kids Safety Box', price: 599, image: '🎨', tag: 'Safe' },
  ];

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Light up your celebrations</h1>
            <p className="hero-subtitle">
              Discover our premium collection of fireworks and sparklers.<br />
              Safe, certified, and eco-friendly options available.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-large">
                Shop Now
              </Link>
              <Link to="/products?category=eco-friendly" className="btn btn-secondary btn-large">
                Eco-Friendly Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Browse by category</h2>
          <div className="categories-grid">
            {categories.map(category => (
              <Link
                key={category.id}
                to={`/products?category=${category.name.toLowerCase().replace(' ', '-')}`}
                className="category-card"
                style={{ '--category-color': category.color }}
              >
                <div className="category-icon" style={{ color: category.color }}>
                  {category.image}
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="container">
          <h2 className="section-title">Featured products</h2>
          <div className="products-grid">
            {featuredProducts.map(product => (
              <Link key={product.id} to={`/products/${product.id}`} className="product-card">
                <div className="product-tag">{product.tag}</div>
                <div className="product-image">
                  <span className="product-emoji">{product.image}</span>
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price">₹{product.price}</p>
                  <button className="product-btn">Buy</button>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Banner */}
      <section className="safety-banner">
        <div className="container">
          <div className="banner-content">
            <h2>Safety first, always</h2>
            <p>
              All our products are certified and tested for safety.<br />
              Follow instructions and celebrate responsibly.
            </p>
            <Link to="/safety-guide" className="btn btn-dark">
              Safety Guidelines
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature">
              <div className="feature-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Get your orders delivered quickly and safely to your doorstep</p>
            </div>
            <div className="feature">
              <div className="feature-icon">✅</div>
              <h3>Certified Products</h3>
              <p>All products are safety certified and quality tested</p>
            </div>
            <div className="feature">
              <div className="feature-icon">💯</div>
              <h3>100% Genuine</h3>
              <p>Authentic products from trusted manufacturers</p>
            </div>
            <div className="feature">
              <div className="feature-icon">🔒</div>
              <h3>Secure Payment</h3>
              <p>Safe and secure payment options with encryption</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
