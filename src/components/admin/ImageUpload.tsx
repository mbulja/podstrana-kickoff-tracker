
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, X, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageUploadProps {
  label: string;
  folder: 'team-photos' | 'sponsors-photos' | 'news-images';
  onImageUploaded: (imagePath: string) => void;
  currentImage?: string;
  disabled?: boolean;
  adminOnly?: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ 
  label, 
  folder, 
  onImageUploaded, 
  currentImage,
  disabled = false,
  adminOnly = true
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  // Check if user has admin access
  const hasAdminAccess = () => {
    if (!adminOnly) return true;
    // Check both possible token storage keys
    return localStorage.getItem('adminToken') !== null || localStorage.getItem('adminAuth') !== null;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    console.log('🚀 Frontend - Starting file upload for folder:', folder);

    // Security check
    if (!hasAdminAccess()) {
      toast({
        title: "Access Denied",
        description: "You need admin privileges to upload images",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "File size must be less than 5MB",
        variant: "destructive"
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);

      console.log('📤 Frontend - FormData contents:');
      console.log('- image:', file.name);
      console.log('- folder:', folder);

      const headers: HeadersInit = {};
      
      // Try to get token from both possible locations
      if (adminOnly) {
        const token = localStorage.getItem('adminToken') || localStorage.getItem('adminAuth');
        if (token && token !== 'true') {
          // If token is not just 'true', use it as Bearer token
          headers['Authorization'] = `Bearer ${token}`;
          console.log('🔑 Frontend - Using token for upload');
        } else if (localStorage.getItem('adminAuth') === 'true') {
          // If adminAuth is 'true', try to get actual token from adminToken
          const actualToken = localStorage.getItem('adminToken');
          if (actualToken) {
            headers['Authorization'] = `Bearer ${actualToken}`;
            console.log('🔑 Frontend - Using adminToken for upload');
          }
        }
        
        if (!headers['Authorization']) {
          console.log('❌ Frontend - No valid token found');
          throw new Error('No authentication token found');
        }
      }

      console.log('🌐 Frontend - Making upload request to:', `${import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com'}/api/admin/upload-image`);

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com'}/api/admin/upload-image`, {
        method: 'POST',
        headers,
        body: formData
      });

      console.log('📡 Frontend - Upload response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('❌ Frontend - Upload failed with response:', errorText);
        throw new Error(`Upload failed: ${response.status} ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Frontend - Upload success, result:', result);
      
      onImageUploaded(result.imagePath);
      
      toast({
        title: "Success",
        description: "Image uploaded successfully"
      });
    } catch (error) {
      console.error('💥 Frontend - Upload error:', error);
      toast({
        title: "Error",
        description: `Failed to upload image: ${error.message}`,
        variant: "destructive"
      });
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
  };

  if (!hasAdminAccess()) {
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="p-4 border rounded-md bg-gray-50 text-gray-500 text-sm">
          Admin privileges required for image upload
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading || disabled}
            className="cursor-pointer"
          />
        </div>
        {uploading && (
          <div className="flex items-center gap-2 text-blue-600">
            <Upload className="w-4 h-4 animate-spin" />
            <span className="text-sm">Uploading...</span>
          </div>
        )}
      </div>

      {/* Preview */}
      {preview && (
        <div className="relative w-32 h-32 border rounded">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-full object-cover rounded"
          />
          <Button
            size="sm"
            variant="destructive"
            className="absolute -top-2 -right-2 w-6 h-6 p-0"
            onClick={clearPreview}
            disabled={uploading}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Current image indicator */}
      {currentImage && !preview && (
        <div className="text-sm text-green-600 flex items-center gap-1">
          <Check className="w-4 h-4" />
          Current image: {currentImage.split('/').pop()}
        </div>
      )}

      {/* Debug info */}
      <p className="text-xs text-gray-500">
        🔒 Upload to: {folder} | Auth: {hasAdminAccess() ? '✅' : '❌'} | Token: {localStorage.getItem('adminToken') ? '✅' : '❌'}
      </p>
    </div>
  );
};

export default ImageUpload;
