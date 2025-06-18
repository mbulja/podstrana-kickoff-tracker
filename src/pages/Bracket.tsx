
import React from 'react';
import Navigation from '../components/Navigation';
import TournamentBracket from '../components/TournamentBracket';
import { Trophy } from 'lucide-react';

const Bracket = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Trophy className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Turnirska Ljestvica</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pratite napredak turnira i pogledajte rezultate utakmica kroz sve kategorije
          </p>
        </div>

        <TournamentBracket />
      </div>
    </div>
  );
};

export default Bracket;
