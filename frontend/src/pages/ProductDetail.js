import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [adding, setAdding] = useState(false);

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8080';
    return `${baseUrl}${imagePath}`;
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
    } catch (err) {
      setError('Product not found');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setAdding(true);
    try {
      await addToCart(product._id, quantity);
      alert(`${quantity} item(s) added to cart!`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await addToCart(product._id, quantity);
      navigate('/cart');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to proceed');
    }
  };

  if (loading) {
    return <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>Loading...</div>;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2>{error || 'Product not found'}</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: '20px' }}>Back to Products</Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 
    ? product.images.map(img => typeof img === 'string' ? img : img.url) 
    : [''];

  return (
    <div className="product-detail-page">
      <div className="container">
        <div className="product-detail">
          <div className="product-images">
            <div className="main-image">
              {images[selectedImage] ? (
                <img src={getImageUrl(images[selectedImage])} alt={product.name} />
              ) : (
                <div className="no-image-placeholder">🎆</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="image-thumbnails">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`thumbnail ${selectedImage === idx ? 'active' : ''}`}
                    onClick={() => setSelectedImage(idx)}
                  >
                    {img ? <img src={getImageUrl(img)} alt={`${product.name} ${idx + 1}`} /> : <div className="no-thumb">🎆</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="product-details">
            <div className="breadcrumb">
              <Link to="/products">Products</Link> / <span>{product.name}</span>
            </div>

            <h1>{product.name}</h1>
            
            <div className="product-meta">
              <span className="category">{product.category}</span>
              {product.stock < 10 && product.stock > 0 && product.isActive !== false && (
                <span className="stock-badge warning">Only {product.stock} left!</span>
              )}
              {(product.stock === 0 || product.isActive === false) && (
                <span className="stock-badge danger">Out of Stock</span>
              )}
              {product.stock >= 10 && product.isActive !== false && (
                <span className="stock-badge success">In Stock</span>
              )}
            </div>

            <div className="price-section">
              <span className="current-price">₹{product.price}</span>
              {product.mrp && product.mrp > product.price && (
                <>
                  <span className="original-price">₹{product.mrp}</span>
                  <span className="discount">{Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off</span>
                </>
              )}
            </div>

            <div className="product-description">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>

            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="specifications">
                <h3>Specifications</h3>
                <ul>
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <li key={key}>
                      <strong>{key}:</strong> {value}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1}>−</button>
                <input type="number" value={quantity} onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} min="1" max={product.stock} />
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock}>+</button>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="btn btn-primary btn-large"
                onClick={handleAddToCart}
                disabled={product.stock === 0 || product.isActive === false || adding}
              >
                {adding ? 'Adding...' : (product.stock === 0 || product.isActive === false) ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                className="btn btn-secondary btn-large"
                onClick={handleBuyNow}
                disabled={product.stock === 0 || product.isActive === false}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
