import React from 'react';
import Navigation from '../components/Navigation';
import SponsorsSection from '../components/SponsorsSection';
import SeasonSelector from '../components/SeasonSelector';

const Sponsors = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="container mx-auto px-4 pt-8 max-w-6xl">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Sponzori</h1>
          <SeasonSelector />
        </div>
      </div>
      <SponsorsSection />
    </div>
  );
};

export default Sponsors;
