import { useState, useEffect } from 'react';
import { validateToken, getUserInfo } from '../services/api';
import toast from 'react-hot-toast';

export const useTikTokAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    const token = localStorage.getItem('tiktok_access_token');
    
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const isValid = await validateToken(token);
      
      if (isValid) {
        const userInfo = await getUserInfo(token);
        setIsAuthenticated(true);
        setUser(userInfo);
      } else {
        localStorage.removeItem('tiktok_access_token');
        setError('Session expired. Please reconnect your account.');
      }
    } catch (err) {
      handleAuthError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthError = (error) => {
    const { status, data } = error.response || {};
    
    if (status === 401) {
      setError('Your session has expired. Please reconnect.');
      localStorage.removeItem('tiktok_access_token');
    } else if (status === 403) {
      setError('Access restricted. TikTok Ads API is not available in your region.');
    } else if (status === 400 && data?.error?.includes('scope')) {
      setError('Missing required permissions. Please grant all requested scopes.');
    } else {
      setError('Authentication failed. Please try again.');
    }
    
    setIsAuthenticated(false);
  };

  const clearError = () => {
    setError(null);
  };

  return {
    isAuthenticated,
    user,
    loading,
    error,
    clearError,
    setIsAuthenticated,
    setUser
  };
};