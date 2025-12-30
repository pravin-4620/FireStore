import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SellerProvider } from './context/SellerContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import SellerLayout from './components/SellerLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import VerifyPhone from './pages/VerifyPhone';
import ResetPassword from './pages/ResetPassword';
import SellerVerifyOTP from './pages/seller/auth/SellerVerifyOTP';
import SellerResetPassword from './pages/seller/auth/SellerResetPassword';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import MyOrders from './pages/MyOrders';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';
import SellerProfile from './pages/SellerProfile';
import TestNotifications from './pages/TestNotifications';

// Seller Pages
import SellerLogin from './pages/seller/auth/SellerLogin';
import SellerRegister from './pages/seller/auth/SellerRegister';
import SellerDashboard from './pages/seller/SellerDashboard';
import SellerProducts from './pages/seller/SellerProducts';
import AddProduct from './pages/seller/AddProduct';
import EditProduct from './pages/seller/EditProduct';
import SellerOrders from './pages/seller/SellerOrders';
import SellerPayments from './pages/seller/SellerPayments';
import SellerReturns from './pages/seller/SellerReturns';
import SellerAnalytics from './pages/seller/SellerAnalytics';
import SellerSettings from './pages/seller/SellerSettings';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminOrders from './pages/admin/Orders';
import AdminSellers from './pages/admin/Sellers';

// Protected Routes
import ProtectedRoute from './components/ProtectedRoute';
import SellerProtectedRoute from './components/SellerProtectedRoute';

function App() {
  const defaultRoute = process.env.REACT_APP_DEFAULT_ROUTE || null;
  const isSellerMode = defaultRoute === '/seller/dashboard';

  return (
    <Router>
      <AuthProvider>
        <SellerProvider>
          <CartProvider>
            <div className="app">
              <Routes>
                {/* Seller Mode - Only Seller Routes */}
                {isSellerMode ? (
                  <>
                    {/* Seller Auth Routes (no layout) */}
                    <Route path="/" element={<Navigate to="/seller/login" replace />} />
                    <Route path="/seller/login" element={<SellerLogin />} />
                    <Route path="/seller/register" element={<SellerRegister />} />
                    <Route path="/seller/verify-otp" element={<SellerVerifyOTP />} />
                    <Route path="/seller/reset-password" element={<SellerResetPassword />} />

                    {/* Seller Routes (with SellerLayout) */}
                    <Route element={<SellerLayoutWrapper />}>
                      <Route path="/seller/dashboard" element={
                        <SellerProtectedRoute>
                          <SellerDashboard />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/products" element={
                        <SellerProtectedRoute>
                          <SellerProducts />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/products/add" element={
                        <SellerProtectedRoute>
                          <AddProduct />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/products/edit/:id" element={
                        <SellerProtectedRoute>
                          <EditProduct />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/orders" element={
                        <SellerProtectedRoute>
                          <SellerOrders />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/payments" element={
                        <SellerProtectedRoute>
                          <SellerPayments />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/returns" element={
                        <SellerProtectedRoute>
                          <SellerReturns />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/analytics" element={
                        <SellerProtectedRoute>
                          <SellerAnalytics />
                        </SellerProtectedRoute>
                      } />
                      <Route path="/seller/settings" element={
                        <SellerProtectedRoute>
                          <SellerSettings />
                        </SellerProtectedRoute>
                      } />
                    </Route>

                    {/* Redirect any other route to seller login */}
                    <Route path="*" element={<Navigate to="/seller/login" replace />} />
                  </>
                ) : (
                  <>
                    {/* Customer Mode - Only Customer Routes */}
                    <Route element={<NavbarLayout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/verify-otp" element={<VerifyOTP />} />
                      <Route path="/verify-phone" element={<VerifyPhone />} />
                      <Route path="/reset-password" element={<ResetPassword />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/products/:id" element={<ProductDetail />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/products/:id" element={<ProductDetail />} />
                      <Route path="/seller/:sellerId" element={<SellerProfile />} />
                      <Route path="/test-notifications" element={<TestNotifications />} />
                      
                      {/* Customer Protected Routes */}
                      <Route path="/cart" element={
                        <ProtectedRoute>
                          <Cart />
                        </ProtectedRoute>
                      } />
                      <Route path="/checkout" element={
                        <ProtectedRoute>
                          <Checkout />
                        </ProtectedRoute>
                      } />
                      <Route path="/order-success/:orderId" element={
                        <ProtectedRoute>
                          <OrderSuccess />
                        </ProtectedRoute>
                      } />
                      <Route path="/my-orders" element={
                        <ProtectedRoute>
                          <MyOrders />
                        </ProtectedRoute>
                      } />
                      <Route path="/orders/:orderId" element={
                        <ProtectedRoute>
                          <OrderDetail />
                        </ProtectedRoute>
                      } />
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      } />

                      {/* Admin Routes */}
                      <Route path="/admin/dashboard" element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/users" element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminUsers />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/orders" element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminOrders />
                        </ProtectedRoute>
                      } />
                      <Route path="/admin/sellers" element={
                        <ProtectedRoute roles={['admin']}>
                          <AdminSellers />
                        </ProtectedRoute>
                      } />
                    </Route>
                  </>
                )}
              </Routes>
            </div>
          </CartProvider>
        </SellerProvider>
      </AuthProvider>
    </Router>
  );
}

// Layout component that includes Navbar and Footer
function NavbarLayout() {
  const { Outlet } = require('react-router-dom');
  return (
    <>
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 200px)' }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

// Seller Layout wrapper
function SellerLayoutWrapper() {
  const { Outlet } = require('react-router-dom');
  return (
    <SellerLayout>
      <Outlet />
    </SellerLayout>
  );
}

export default App;
