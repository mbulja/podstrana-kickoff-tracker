
import React from 'react';
import { getImageUrl } from '@/lib/api';

// Temporary component to test image loading on mobile
const ImageTestComponent = () => {
  const FINAL_API_BASE_URL = import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com';
  const testImageUrl = `${FINAL_API_BASE_URL}/public/news-images/test.jpg`;
  
  // Test getImageUrl function
  const testPath = '/news-images/test.jpg';
  const processedUrl = getImageUrl(testPath, 'news-images');
  
  return (
    <div className="p-4 border border-red-500 m-4">
      <h3 className="font-bold mb-2">Image Test Component (Mobile Debug)</h3>
      <p className="text-sm mb-2">Direct URL: {testImageUrl}</p>
      <p className="text-sm mb-2">Processed URL: {processedUrl}</p>
      
      <div className="grid grid-cols-1 gap-4">
        <div>
          <p className="text-xs mb-1">Direct test:</p>
          <img 
            src={testImageUrl}
            alt="Direct Test" 
            className="w-32 h-32 border"
            onLoad={() => console.log('✅ Direct image loaded successfully')}
            onError={(e) => {
              console.error('❌ Direct image failed:', e.currentTarget.src);
              e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop';
            }}
          />
        </div>
        
        <div>
          <p className="text-xs mb-1">getImageUrl test:</p>
          <img 
            src={processedUrl}
            alt="Processed Test" 
            className="w-32 h-32 border"
            onLoad={() => console.log('✅ Processed image loaded successfully')}
            onError={(e) => {
              console.error('❌ Processed image failed:', e.currentTarget.src);
              e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop';
            }}
          />
        </div>
      </div>
      
      <div className="mt-2 text-xs">
        <p>API URL: {FINAL_API_BASE_URL}</p>
        <p>User Agent: {navigator.userAgent.substring(0, 50)}...</p>
        <p>Platform: {navigator.platform}</p>
      </div>
    </div>
  );
};

export default ImageTestComponent;
