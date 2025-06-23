
import React from 'react';

// Temporary component to test image loading on mobile
const ImageTestComponent = () => {
  const testImageUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/public/news-images/test.jpg`;
  
  return (
    <div className="p-4 border border-red-500 m-4">
      <h3 className="font-bold mb-2">Image Test Component (Mobile Debug)</h3>
      <p className="text-sm mb-2">Testing image URL: {testImageUrl}</p>
      
      <img 
        src={testImageUrl}
        alt="Test" 
        className="w-32 h-32 border"
        onLoad={() => console.log('✅ Test image loaded successfully')}
        onError={(e) => {
          console.error('❌ Test image failed:', e.currentTarget.src);
          e.currentTarget.src = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop';
        }}
      />
      
      <div className="mt-2 text-xs">
        <p>API URL: {import.meta.env.VITE_API_URL}</p>
        <p>User Agent: {navigator.userAgent.substring(0, 50)}...</p>
        <p>Platform: {navigator.platform}</p>
      </div>
    </div>
  );
};

export default ImageTestComponent;
