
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
    const token = localStorage.getItem('adminToken');
    
    if (!token) {
      setIsAuthenticated(false);
      setAdminUser(null);
      setIsLoading(false);
      return false;
    }

    try {
      const response = await apiClient.get(api.admin.verifyToken());
      
      if (response.valid) {
        setIsAuthenticated(true);
        setAdminUser(response.admin);
        setIsLoading(false);
        return true;
      } else {
        // Token is invalid
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminAuth');
        setIsAuthenticated(false);
        setAdminUser(null);
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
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
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminAuth', 'true');
    checkAuth();
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminAuth');
    setIsAuthenticated(false);
    setAdminUser(null);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return {
    isAuthenticated,
    isLoading,
    adminUser,
    login,
    logout,
    checkAuth
  };
};
