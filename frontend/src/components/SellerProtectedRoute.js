import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { SellerContext } from '../context/SellerContext';

const SellerProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useContext(SellerContext);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        <div style={{
          fontSize: '18px',
          color: '#0071e3',
          fontWeight: '500'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/seller/login" replace />;
  }

  return children;
};

export default SellerProtectedRoute;
