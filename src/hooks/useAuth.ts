
import { useState, useEffect } from 'react';
import { apiClient, api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface LoginCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  message: string;
  token: string;
}

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('adminToken');
    if (token) {
      apiClient.setToken(token);
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      console.log('Attempting admin login with:', credentials.username);
      
      const response = await apiClient.post<LoginResponse>(api.admin.login(), credentials);
      
      if (response.token) {
        localStorage.setItem('adminToken', response.token);
        apiClient.setToken(response.token);
        setIsAuthenticated(true);
        toast({
          title: "Success",
          description: "Successfully logged in!",
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: "Invalid username or password",
        variant: "destructive",
      });
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    apiClient.clearToken();
    setIsAuthenticated(false);
    toast({
      title: "Success",
      description: "Successfully logged out!",
    });
  };

  return {
    isAuthenticated,
    isLoading,
    login,
    logout,
  };
};
