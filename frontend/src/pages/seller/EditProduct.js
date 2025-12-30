import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { SellerContext } from '../../context/SellerContext';
import '../Auth.css';

const EditProduct = () => {
  const { id: productId } = useParams();
  const navigate = useNavigate();
  const { api } = useContext(SellerContext);
  const [loading, setLoading] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    discount: '0',
    stock: '',
    image: null,
    currentImageUrl: '',
    safetyInstructions: '',
    isActive: true,
    specifications: {
      weight: '',
      dimensions: '',
      duration: '',
      noise_level: ''
    }
  });

  const categories = [
    { value: 'kids', label: 'Kids Special' },
    { value: 'family-packs', label: 'Family Packs' },
    { value: 'gift-boxes', label: 'Gift Boxes' },
    { value: 'sparklers', label: 'Sparklers' },
    { value: 'ground-chakkars', label: 'Ground Chakkars' },
    { value: 'aerial-fireworks', label: 'Aerial Fireworks' },
    { value: 'sound-crackers', label: 'Sound Crackers' },
    { value: 'eco-friendly', label: 'Eco-Friendly' }
  ];

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/sellers/products/${productId}`);
      const product = data.product;
      
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        price: product.price || '',
        discount: product.discount || '0',
        stock: product.stock || '',
        image: null,
        currentImageUrl: product.images?.[0]?.url || '',
        safetyInstructions: product.safetyInstructions || '',
        isActive: product.isActive !== false,
        specifications: {
          weight: product.specifications?.weight || '',
          dimensions: product.specifications?.dimensions || '',
          duration: product.specifications?.duration || '',
          noise_level: product.specifications?.noise_level || ''
        }
      });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to load product details';
      setError(errorMsg);
      console.error('Fetch product error:', err);
      console.error('Error response:', err.response?.data);
    } finally {
      setFetchingProduct(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSpecChange = (field, value) => {
    setFormData({
      ...formData,
      specifications: {
        ...formData.specifications,
        [field]: value
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!formData.name.trim()) {
        throw new Error('Product name is required');
      }
      if (!formData.category) {
        throw new Error('Please select a category');
      }
      if (!formData.price || parseFloat(formData.price) <= 0) {
        throw new Error('Please enter a valid price');
      }
      if (formData.stock === '' || parseInt(formData.stock) < 0) {
        throw new Error('Please enter valid stock quantity');
      }
      if (!formData.safetyInstructions.trim()) {
        throw new Error('Safety instructions are required');
      }

      const productData = new FormData();
      productData.append('name', formData.name.trim());
      productData.append('description', formData.description.trim());
      productData.append('category', formData.category);
      productData.append('price', parseFloat(formData.price));
      productData.append('discount', parseFloat(formData.discount) || 0);
      productData.append('stock', parseInt(formData.stock));
      productData.append('safetyInstructions', formData.safetyInstructions.trim());
      productData.append('specifications', JSON.stringify(formData.specifications));
      productData.append('isActive', formData.isActive);
      
      // Only append image if a new one is selected
      if (formData.image) {
        productData.append('image', formData.image);
      }

      await api.put(`/sellers/products/${productId}`, productData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setSuccess('Product updated successfully!');
      
      setTimeout(() => {
        navigate('/seller/products');
      }, 1500);
    } catch (err) {
      console.error('Update product error:', err);
      setError(err.message || err.response?.data?.message || 'Failed to update product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProduct) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '18px', color: '#86868b' }}>Loading product...</div>
      </div>
    );
  }

  return (
    <div className="auth-container" style={{ background: '#f5f5f7', minHeight: 'calc(100vh - 70px)', padding: '40px 24px' }}>
      <div className="auth-card" style={{ maxWidth: '700px', margin: '0 auto', backgroundColor: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #d2d2d7' }}>
        <h2 style={{ fontSize: '32px', fontWeight: '700', margin: '0 0 8px 0', color: '#1d1d1f' }}>✏️ Edit Product</h2>
        <p style={{ color: '#86868b', marginBottom: '32px', fontSize: '16px' }}>
          Update your product details
        </p>
        
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Product Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Premium Sparkler Pack"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your product features and benefits..."
              rows="3"
              style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontFamily: 'inherit', fontSize: '14px', width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px', width: '100%' }}
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock *</label>
              <input
                id="stock"
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                placeholder="100"
                min="0"
                required
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px', width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="price">Price (₹) *</label>
              <input
                id="price"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="299"
                step="0.01"
                min="0"
                required
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px', width: '100%' }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="discount">Discount (%)</label>
              <input
                id="discount"
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleInputChange}
                placeholder="0"
                min="0"
                max="100"
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px', width: '100%' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="safetyInstructions">Safety Instructions *</label>
            <textarea
              id="safetyInstructions"
              name="safetyInstructions"
              value={formData.safetyInstructions}
              onChange={handleInputChange}
              placeholder="Important safety guidelines for using this product..."
              rows="3"
              required
              style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontFamily: 'inherit', fontSize: '14px', width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Product Image (JPG/JPEG only)</label>
            {formData.currentImageUrl && (
              <div style={{ marginBottom: '12px' }}>
                <img 
                  src={`http://localhost:8080${formData.currentImageUrl}`} 
                  alt="Current product" 
                  style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #d2d2d7' }}
                />
                <p style={{ fontSize: '12px', color: '#86868b', marginTop: '4px' }}>Current image</p>
              </div>
            )}
            <input
              id="image"
              type="file"
              name="image"
              accept=".jpg,.jpeg,image/jpeg"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setFormData({ ...formData, image: e.target.files[0] });
                }
              }}
              style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px', width: '100%' }}
            />
            <small style={{ color: '#86868b', fontSize: '12px', marginTop: '4px', display: 'block' }}>
              Upload a new image to replace current one. Accepted formats: JPG, JPEG. Max size: 5MB
            </small>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '16px', fontWeight: '500' }}>
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                style={{ marginRight: '8px', width: '18px', height: '18px', cursor: 'pointer' }}
              />
              Product is active (visible to customers)
            </label>
            <small style={{ color: '#86868b', fontSize: '12px', marginTop: '4px', display: 'block', marginLeft: '26px' }}>
              Uncheck to mark product as out of stock or temporarily unavailable
            </small>
          </div>

          <div className="form-group">
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Specifications (Optional)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <input
                type="text"
                placeholder="Weight (e.g., 500g)"
                value={formData.specifications.weight}
                onChange={(e) => handleSpecChange('weight', e.target.value)}
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px' }}
              />
              <input
                type="text"
                placeholder="Dimensions"
                value={formData.specifications.dimensions}
                onChange={(e) => handleSpecChange('dimensions', e.target.value)}
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px' }}
              />
              <input
                type="text"
                placeholder="Duration (e.g., 60 seconds)"
                value={formData.specifications.duration}
                onChange={(e) => handleSpecChange('duration', e.target.value)}
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px' }}
              />
              <input
                type="text"
                placeholder="Noise Level (Low/Medium/High)"
                value={formData.specifications.noise_level}
                onChange={(e) => handleSpecChange('noise_level', e.target.value)}
                style={{ padding: '12px', border: '1px solid #d2d2d7', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: loading ? '#d2d2d7' : '#0071e3',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '17px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '32px',
              transition: 'all 0.2s',
              boxShadow: loading ? 'none' : '0 2px 8px rgba(0, 113, 227, 0.3)'
            }}
          >
            {loading ? 'Updating Product...' : 'Update Product'}
          </button>
        </form>

        <div className="auth-footer" style={{ marginTop: '24px', textAlign: 'center' }}>
          <Link to="/seller/products" style={{ color: '#0071e3', textDecoration: 'none', fontSize: '16px', fontWeight: '500' }}>← Back to Products</Link>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
