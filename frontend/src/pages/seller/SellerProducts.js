import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { SellerContext } from '../../context/SellerContext';
import './SellerPages.css';

const SellerProducts = () => {
  const navigate = useNavigate();
  const { api } = useContext(SellerContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/sellers/products/');
      setProducts(data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/sellers/products/${productId}`);
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const toggleProductStatus = async (productId, currentStatus) => {
    try {
      await api.put(`/sellers/products/${productId}`, {
        isActive: !currentStatus
      });
      fetchProducts();
    } catch (error) {
      console.error('Error updating product status:', error);
      alert('Failed to update product status');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div style={{ fontSize: '18px', color: '#86868b' }}>Loading products...</div>
      </div>
    );
  }

  return (
    <div className="seller-page" style={{ padding: '40px 24px', background: '#f5f5f7', minHeight: 'calc(100vh - 70px)' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
          <div>
            <h1 style={{ fontSize: '40px', fontWeight: '700', margin: '0 0 8px 0', color: '#1d1d1f' }}>🛍️ Products</h1>
            <p style={{ color: '#86868b', margin: 0, fontSize: '17px' }}>{products.length} product{products.length !== 1 ? 's' : ''} listed</p>
          </div>
          <Link 
            to="/seller/products/add"
            style={{
              padding: '14px 28px',
              background: '#0071e3',
              color: 'white',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: '600',
              fontSize: '15px',
              transition: 'all 0.3s',
              boxShadow: '0 2px 8px rgba(0, 113, 227, 0.2)',
              display: 'inline-block'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#0077ed';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 16px rgba(0, 113, 227, 0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#0071e3';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(0, 113, 227, 0.2)';
            }}
          >
            + Add New Product
          </Link>
        </div>

        <div className="products-content" style={{ backgroundColor: 'white', borderRadius: '16px', padding: '0', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #d2d2d7' }}>
          {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 40px' }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
              <h3 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '12px', color: '#1d1d1f' }}>No products yet</h3>
              <p style={{ color: '#86868b', fontSize: '16px', marginBottom: '32px' }}>Start by adding your first product to your store</p>
              <Link 
                to="/seller/products/add" 
                className="btn btn-primary"
                style={{
                  backgroundColor: '#0071e3',
                  color: 'white',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '16px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-block'
                }}
              >
                + Add Product
              </Link>
            </div>
          ) : (
            <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: '#f5f5f7' }}>
                <tr style={{ borderBottom: '2px solid #d2d2d7' }}>
                  <th style={{ padding: '18px 24px', textAlign: 'left', fontWeight: '600', fontSize: '14px', color: '#1d1d1f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Product Name</th>
                  <th style={{ padding: '18px 24px', textAlign: 'left', fontWeight: '600', fontSize: '14px', color: '#1d1d1f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price</th>
                  <th style={{ padding: '18px 24px', textAlign: 'left', fontWeight: '600', fontSize: '14px', color: '#1d1d1f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Stock</th>
                  <th style={{ padding: '18px 24px', textAlign: 'left', fontWeight: '600', fontSize: '14px', color: '#1d1d1f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                  <th style={{ padding: '18px 24px', textAlign: 'center', fontWeight: '600', fontSize: '14px', color: '#1d1d1f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} style={{ borderBottom: '1px solid #f5f5f7', transition: 'background-color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fafafa'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                    <td style={{ padding: '20px 24px' }}>
                      <Link to={`/products/${product._id}`} style={{ color: '#0071e3', textDecoration: 'none', fontWeight: '500', fontSize: '16px' }}>
                        {product.name}
                      </Link>
                    </td>
                    <td style={{ padding: '20px 24px', fontSize: '16px', fontWeight: '600', color: '#1d1d1f' }}>₹{product.price}</td>
                    <td style={{ padding: '20px 24px', fontSize: '15px', color: '#86868b' }}>{product.stock} units</td>
                    <td style={{ padding: '20px 24px' }}>
                      <button
                        onClick={() => toggleProductStatus(product._id, product.isActive)}
                        style={{ 
                          padding: '6px 14px', 
                          borderRadius: '6px', 
                          fontSize: '13px', 
                          fontWeight: '600',
                          background: product.isActive ? '#e8f5e9' : '#ffebee',
                          color: product.isActive ? '#0d6a2e' : '#c41e3a',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                        title={product.isActive ? 'Click to mark as out of stock' : 'Click to mark as available'}
                      >
                        {product.isActive ? '✓ Active' : '✕ Out of Stock'}
                      </button>
                    </td>
                    <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                      <button 
                        onClick={() => navigate(`/seller/products/edit/${product._id}`)}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#0071e3',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          marginRight: '10px',
                          transition: 'all 0.2s'
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(product._id)}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#ff3b30',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerProducts;
