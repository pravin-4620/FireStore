import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import api from '../utils/api';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [addingToCart, setAddingToCart] = useState({});

  // Helper function to get full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:8080';
    return `${baseUrl}${imagePath}`;
  };

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sellerSearch = searchParams.get('seller') || '';
  const [searchInput, setSearchInput] = useState(search);
  const [sellerSearchInput, setSellerSearchInput] = useState(sellerSearch);

  const categories = [
    'All',
    'Sparklers',
    'Ground Chakkars',
    'Aerial Fireworks',
    'Sound Crackers',
    'Kids Special',
    'Eco-Friendly',
    'Gift Boxes',
    'Family Packs'
  ];

  useEffect(() => {
    fetchProducts();
  }, [category, search, sellerSearch]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (category && category !== 'all') params.append('category', category);
      if (search) params.append('search', search);
      if (sellerSearch) params.append('sellerName', sellerSearch);

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products);
    } catch (err) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (cat) => {
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'All') {
      newParams.delete('category');
    } else {
      newParams.set('category', cat.toLowerCase().replace(' ', '-'));
    }
    setSearchParams(newParams);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      newParams.set('search', searchInput);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const handleSellerSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (sellerSearchInput.trim()) {
      newParams.set('seller', sellerSearchInput);
    } else {
      newParams.delete('seller');
    }
    setSearchParams(newParams);
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    setAddingToCart(prev => ({ ...prev, [productId]: true }));
    try {
      await addToCart(productId, 1);
      alert('Product added to cart!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [productId]: false }));
    }
  };

  return (
    <div className="products-page">
      <div className="container">
        <div className="products-header">
          <h1>Our Products</h1>
          
          <div className="search-filters">
            <form className="search-bar" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search crackers..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>
            
            <form className="search-bar seller-search" onSubmit={handleSellerSearch}>
              <input
                type="text"
                placeholder="Search by seller..."
                value={sellerSearchInput}
                onChange={(e) => setSellerSearchInput(e.target.value)}
              />
              <button type="submit">Search Seller</button>
            </form>
          </div>
        </div>

        <div className="categories-filter">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-btn ${(cat === 'All' && !category) || category === cat.toLowerCase().replace(' ', '-') ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="no-products">
            <h3>No products found</h3>
            <p>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                <Link to={`/products/${product._id}`} className="product-image">
                  {product.images && product.images.length > 0 && product.images[0].url ? (
                    <img src={getImageUrl(product.images[0].url)} alt={product.name} />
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
                  {product.seller && (
                    <p className="product-seller">
                      Sold by: <strong>{product.seller.storeName || product.seller.name || 'FireStore'}</strong>
                    </p>
                  )}
                  <p className="product-category">{product.category}</p>
                  <p className="product-description">{product.description?.substring(0, 80)}...</p>
                  
                  <div className="product-footer">
                    <div className="product-price">
                      <span className="price">₹{product.price}</span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="mrp">₹{product.mrp}</span>
                      )}
                    </div>
                    
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleAddToCart(product._id)}
                      disabled={product.stock === 0 || product.isActive === false || addingToCart[product._id]}
                    >
                      {addingToCart[product._id] ? 'Adding...' : (product.stock === 0 || product.isActive === false) ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
