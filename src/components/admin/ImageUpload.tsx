
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, X, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ImageUploadProps {
  label: string;
  folder: 'team-photos' | 'sponsors-photos' | 'news-images'; // Stricter typing
  onImageUploaded: (imagePath: string) => void;
  currentImage?: string;
  disabled?: boolean;
  adminOnly?: boolean; // New prop to enforce admin-only uploads
}

const ImageUpload: React.FC<ImageUploadProps> = ({ 
  label, 
  folder, 
  onImageUploaded, 
  currentImage,
  disabled = false,
  adminOnly = true // Default to admin-only for security
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  // Check if user has admin token when adminOnly is true
  const hasAdminAccess = () => {
    if (!adminOnly) return true;
    return localStorage.getItem('adminToken') !== null;
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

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

      const headers: HeadersInit = {};
      
      // Only add admin token if adminOnly is true
      if (adminOnly) {
        const token = localStorage.getItem('adminToken');
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com'}/api/admin/upload-image`, {
        method: 'POST',
        headers,
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      onImageUploaded(result.imagePath);
      
      toast({
        title: "Success",
        description: "Image uploaded successfully"
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload image",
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

      {/* Security info */}
      {adminOnly && (
        <p className="text-xs text-gray-500">
          🔒 Admin-only upload to {folder} folder
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
