
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAdminAuth();
  const navigate = useNavigate();

  console.log('🛡️ AuthGuard render:', { isAuthenticated, isLoading });

  useEffect(() => {
    console.log('🛡️ AuthGuard useEffect:', { isAuthenticated, isLoading });
    if (!isLoading && !isAuthenticated) {
      console.log('🔄 Redirecting to admin login...');
      navigate('/admin/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    console.log('⏳ AuthGuard: Showing loading state');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-4" />
            <p className="text-gray-600">Checking authentication...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('❌ AuthGuard: User not authenticated, showing access denied');
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-8">
            <Shield className="w-12 h-12 text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 text-center">
              You need to be logged in as an administrator to access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  console.log('✅ AuthGuard: User authenticated, rendering children');
  return <>{children}</>;
};

export default AuthGuard;
