import React, { createContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api'
});

// Add interceptor to include token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sellerToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const SellerContext = createContext();

export const SellerProvider = ({ children }) => {
  const [seller, setSeller] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if seller is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('sellerToken');
      if (token) {
        try {
          const { data } = await api.get('/sellers/auth/profile');
          setSeller(data.seller);
          setIsAuthenticated(true);
        } catch (err) {
          localStorage.removeItem('sellerToken');
          setIsAuthenticated(false);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const register = useCallback(async (formData) => {
    try {
      setError(null);
      const { data } = await api.post('/sellers/auth/register', formData);

      // If OTP is required, skip storing token until verification
      if (data.requireOTP || data.otpSent) {
        return data;
      }

      localStorage.setItem('sellerToken', data.token);
      setSeller(data.seller);
      setIsAuthenticated(true);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      throw err;
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      setError(null);
      const { data } = await api.post('/sellers/auth/login', { email, password });

      // If OTP is required, return payload for OTP verification
      if (data.requireOTP || data.otpSent) {
        return data;
      }

      localStorage.setItem('sellerToken', data.token);
      setSeller(data.seller);
      setIsAuthenticated(true);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw err;
    }
  }, []);

  const verifyOtp = useCallback(async ({ email, otp, purpose, tempToken }) => {
    const { data } = await api.post('/sellers/auth/verify-otp', { email, otp, purpose, tempToken });
    localStorage.setItem('sellerToken', data.token);
    setSeller(data.seller);
    setIsAuthenticated(true);
    return data;
  }, []);

  const resendOtp = useCallback(async ({ email, purpose, tempToken }) => {
    await api.post('/sellers/auth/resend-otp', { email, purpose, tempToken });
    return true;
  }, []);

  const sendPasswordResetOtp = useCallback(async (email) => {
    await api.post('/sellers/auth/password-reset/send-otp', { email });
    return true;
  }, []);

  const resetPasswordWithOtp = useCallback(async ({ email, otp, newPassword }) => {
    await api.post('/sellers/auth/password-reset/verify', { email, otp, newPassword });
    return true;
  }, []);

  const setSellerAfterVerification = useCallback((sellerData) => {
    setSeller(sellerData);
    setIsAuthenticated(!!sellerData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sellerToken');
    setSeller(null);
    setIsAuthenticated(false);
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    try {
      setError(null);
      const { data } = await api.put('/sellers/auth/profile', profileData);
      setSeller(data.seller);
      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Update failed';
      setError(message);
      throw err;
    }
  }, []);

  const updateBankDetails = useCallback(async (bankData) => {
    try {
      setError(null);
      await api.put('/sellers/auth/bank-details', { bankDetails: bankData });
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Update failed';
      setError(message);
      throw err;
    }
  }, []);

  const changePassword = useCallback(async (passwords) => {
    try {
      setError(null);
      await api.put('/sellers/auth/change-password', passwords);
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Change password failed';
      setError(message);
      throw err;
    }
  }, []);

  const value = {
    seller,
    isAuthenticated,
    loading,
    error,
    register,
    login,
    logout,
    verifyOtp,
    resendOtp,
    sendPasswordResetOtp,
    resetPasswordWithOtp,
    setSellerAfterVerification,
    updateProfile,
    updateBankDetails,
    changePassword,
    api
  };

  return (
    <SellerContext.Provider value={value}>
      {children}
    </SellerContext.Provider>
  );
};
