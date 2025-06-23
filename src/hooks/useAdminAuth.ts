
import { useState, useEffect } from 'react';
import { api, apiClient } from '@/lib/api';

interface AdminUser {
  admin_id: number;
  username: string;
}

interface UseAdminAuthReturn {
  isAuthenticated: boolean;
  isLoading: boolean;
  adminUser: AdminUser | null;
  login: (token: string) => void;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

export const useAdminAuth = (): UseAdminAuthReturn => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const checkAuth = async (): Promise<boolean> => {
    console.log('🔐 Checking admin authentication...');
    const token = localStorage.getItem('adminToken');
    
    console.log('🔑 Token from localStorage:', token ? 'EXISTS' : 'NOT_FOUND');
    
    if (!token) {
      console.log('❌ No token found, setting unauthenticated');
      setIsAuthenticated(false);
      setAdminUser(null);
      setIsLoading(false);
      return false;
    }

    try {
      console.log('🌐 Making verify token request...');
      const response = await apiClient.get(api.admin.verifyToken());
      console.log('✅ Verify token response:', response);
      
      if (response.valid) {
        console.log('✅ Token is valid, user authenticated');
        setIsAuthenticated(true);
        setAdminUser(response.admin);
        setIsLoading(false);
        return true;
      } else {
        console.log('❌ Token is invalid');
        // Token is invalid
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminAuth');
        setIsAuthenticated(false);
        setAdminUser(null);
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('❌ Auth check failed:', error);
      // Remove invalid token
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminAuth');
      setIsAuthenticated(false);
      setAdminUser(null);
      setIsLoading(false);
      return false;
    }
  };

  const login = (token: string) => {
    console.log('🔐 Admin login with token');
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminAuth', 'true');
    checkAuth();
  };

  const logout = () => {
    console.log('🚪 Admin logout');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminAuth');
    setIsAuthenticated(false);
    setAdminUser(null);
  };

  useEffect(() => {
    console.log('🚀 useAdminAuth hook initialized');
    checkAuth();
  }, []);

  console.log('🔍 Current auth state:', { isAuthenticated, isLoading, adminUser });

  return {
    isAuthenticated,
    isLoading,
    adminUser,
    login,
    logout,
    checkAuth
  };
};
