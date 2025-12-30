import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import './SellerProfile.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const SellerProfile = () => {
  const { sellerId } = useParams();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSellerInfo();
  }, [sellerId]);

  const fetchSellerInfo = async () => {
    try {
      setLoading(true);
      // Fetch seller details
      const { data: sellerData } = await api.get(`/sellers/${sellerId}/public`);
      setSeller(sellerData.seller);

      // Fetch seller's products
      const { data: productsData } = await api.get(`/products?seller=${sellerId}`);
      setProducts(productsData.products);
    } catch (err) {
      setError('Failed to load seller information');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#86868b' }}>Loading seller information...</div>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2>{error || 'Seller not found'}</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="seller-profile-page">
      <div className="container">
        {/* Seller Header */}
        <div className="seller-profile-header">
          <div className="seller-avatar">
            {seller.storeName ? seller.storeName.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="seller-info">
            <h1>{seller.storeName || seller.name}</h1>
            <div className="seller-meta">
              <span className="rating">
                ⭐ {seller.ratings?.average?.toFixed(1) || 'New'} 
                {seller.ratings?.count > 0 && ` (${seller.ratings.count} reviews)`}
              </span>
              <span className="products-count">
                📦 {seller.totalProducts || 0} Products
              </span>
              <span className="join-date">
                📅 Member since {new Date(seller.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Seller Details */}
        <div className="seller-details-grid">
          <div className="seller-about">
            <h2>About the Store</h2>
            <p>{seller.storeDescription || 'Welcome to our store! We offer quality products with great service.'}</p>
            
            {seller.businessInfo && (
              <div className="business-info">
                <h3>Business Information</h3>
                <div className="info-grid">
                  {seller.businessInfo.gst && (
                    <div className="info-item">
                      <strong>GST Number:</strong>
                      <span>{seller.businessInfo.gst}</span>
                    </div>
                  )}
                  {seller.businessInfo.pan && (
                    <div className="info-item">
                      <strong>PAN Number:</strong>
                      <span>{seller.businessInfo.pan}</span>
                    </div>
                  )}
                  {seller.businessInfo.address && (
                    <div className="info-item">
                      <strong>Business Address:</strong>
                      <span>{seller.businessInfo.address}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="seller-contact">
            <h2>Contact Information</h2>
            <div className="contact-details">
              {seller.email && (
                <div className="contact-item">
                  <span className="icon">📧</span>
                  <div>
                    <strong>Email</strong>
                    <a href={`mailto:${seller.email}`}>{seller.email}</a>
                  </div>
                </div>
              )}
              {seller.phone && (
                <div className="contact-item">
                  <span className="icon">📱</span>
                  <div>
                    <strong>Phone</strong>
                    <a href={`tel:${seller.phone}`}>{seller.phone}</a>
                  </div>
                </div>
              )}
              {seller.address && (
                <div className="contact-item">
                  <span className="icon">📍</span>
                  <div>
                    <strong>Location</strong>
                    <p>{seller.address}</p>
                  </div>
                </div>
              )}
            </div>

            {seller.socialLinks && (
              <div className="social-links">
                <h3>Follow Us</h3>
                <div className="social-icons">
                  {seller.socialLinks.facebook && (
                    <a href={seller.socialLinks.facebook} target="_blank" rel="noopener noreferrer">
                      Facebook
                    </a>
                  )}
                  {seller.socialLinks.instagram && (
                    <a href={seller.socialLinks.instagram} target="_blank" rel="noopener noreferrer">
                      Instagram
                    </a>
                  )}
                  {seller.socialLinks.twitter && (
                    <a href={seller.socialLinks.twitter} target="_blank" rel="noopener noreferrer">
                      Twitter
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Seller Products */}
        <div className="seller-products-section">
          <h2>Products from {seller.storeName || seller.name}</h2>
          {products.length === 0 ? (
            <p className="no-products">This seller currently has no products listed.</p>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <div key={product._id} className="product-card">
                  <Link to={`/products/${product._id}`} className="product-image">
                    {product.images && product.images.length > 0 && product.images[0].url ? (
                      <img 
                        src={`${API_URL}${product.images[0].url}`} 
                        alt={product.name} 
                      />
                    ) : (
                      <div className="no-image">🎆</div>
                    )}
                    {product.stock < 10 && product.stock > 0 && product.isActive !== false && (
                      <span className="badge badge-warning">Only {product.stock} left</span>
                    )}
                    {(product.stock === 0 || product.isActive === false) && (
                      <span className="badge badge-danger">Out of Stock</span>
                    )}
                  </Link>
                  
                  <div className="product-info">
                    <Link to={`/products/${product._id}`}>
                      <h3>{product.name}</h3>
                    </Link>
                    <p className="product-category">{product.category}</p>
                    <div className="product-footer">
                      <span className="price">₹{product.price}</span>
                      <Link to={`/products/${product._id}`} className="btn btn-sm btn-primary">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerProfile;
