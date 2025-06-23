
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, api } from '@/lib/api';
import { Shield } from 'lucide-react';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminAuth = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        
        if (!token) {
          console.log('No admin token found, redirecting to login');
          setIsAuthenticated(false);
          navigate('/admin/login');
          return;
        }

        // Verify token with backend
        const response = await apiClient.get('/api/admin/verify-token', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.valid) {
          setIsAuthenticated(true);
        } else {
          console.log('Invalid token, clearing localStorage and redirecting');
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminAuth');
          setIsAuthenticated(false);
          navigate('/admin/login');
        }

      } catch (error) {
        console.error('Admin auth verification failed:', error);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminAuth');
        setIsAuthenticated(false);
        navigate('/admin/login');
      }
    };

    checkAdminAuth();
  }, [navigate]);

  // Show loading while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Show children only if authenticated
  return isAuthenticated ? <>{children}</> : null;
};

export default AdminAuthGuard;
