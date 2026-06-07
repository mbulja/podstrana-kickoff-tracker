
import React from 'react';
import Navigation from '../components/Navigation';
import TournamentBracket from '../components/TournamentBracket';
import { Trophy } from 'lucide-react';

const Bracket = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Page header */}
        <div className="text-center mb-10">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: 'rgba(130,187,202,0.12)', border: '2px solid rgba(130,187,202,0.3)' }}
          >
            <Trophy className="w-8 h-8" style={{ color: 'rgb(130,187,202)' }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">Kostur turnira</h1>
          <p className="text-slate-500">Pratite napredak i rezultate kroz sve kategorije</p>
        </div>

        <TournamentBracket />
      </div>
    </div>
  );
};

export default Bracket;
