
import React from 'react';
import { getImageUrl } from '@/lib/api';

const ImageTestComponent = () => {
  // Test different image paths
  const testImages = [
    'logo.png',
    'tournament-logo.jpg',
    'team_photos/team1.jpg'
  ];

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold">Image URL Test</h2>
      {testImages.map((imagePath, index) => (
        <div key={index} className="border p-2 rounded">
          <p className="text-sm text-gray-600">Path: {imagePath}</p>
          <p className="text-sm font-mono">{getImageUrl(imagePath)}</p>
          <img 
            src={getImageUrl(imagePath)} 
            alt={`Test ${index + 1}`}
            className="mt-2 max-w-xs h-auto"
            onError={(e) => {
              e.currentTarget.src = '/placeholder.svg';
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default ImageTestComponent;
