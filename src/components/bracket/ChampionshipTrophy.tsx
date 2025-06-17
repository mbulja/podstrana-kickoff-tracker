
import React from 'react';

const ChampionshipTrophy: React.FC = () => {
  return (
    <div className="mt-16 text-center">
      <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full p-8 inline-block shadow-lg border-4 border-yellow-300">
        {/* Trophy icon removed */}
      </div>
      <div className="text-2xl font-bold text-gray-700 mt-4">CHAMPION</div>
      <div className="text-gray-500 mt-2">Tournament Winner</div>
    </div>
  );
};

export default ChampionshipTrophy;
