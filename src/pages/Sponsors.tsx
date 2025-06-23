
import React from 'react';
import Navigation from '../components/Navigation';
import SponsorsSection from '../components/SponsorsSection';
import ImageTestComponent from '../components/ImageTestComponent';

const Sponsors = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      {/* Dodajemo test komponentu za debugging */}
      <div className="container mx-auto px-4 py-4">
        <ImageTestComponent />
      </div>
      
      <SponsorsSection />
    </div>
  );
};

export default Sponsors;
