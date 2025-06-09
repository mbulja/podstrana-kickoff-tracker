
import React, { useState } from 'react';
import { Trophy, Users, Calendar } from 'lucide-react';

const TournamentBracket = () => {
  const [activeCategory, setActiveCategory] = useState('seniors');

  const categories = [
    { id: 'seniors', name: 'Seniors', icon: Trophy, color: 'blue' },
    { id: 'veterans', name: 'Veterans', icon: Users, color: 'green' },
    { id: 'war-veterans', name: 'War Veterans', icon: Calendar, color: 'red' }
  ];

  const bracketData = {
    seniors: {
      quarterFinals: [
        { home: 'Podstrana United', away: 'Sea Eagles', homeScore: 3, awayScore: 1, winner: 'Podstrana United' },
        { home: 'Coastal Warriors', away: 'Mountain Lions', homeScore: 2, awayScore: 0, winner: 'Coastal Warriors' },
        { home: 'Storm FC', away: 'Lightning', homeScore: 1, awayScore: 2, winner: 'Lightning' },
        { home: 'Thunder United', away: 'Waves FC', homeScore: 4, awayScore: 1, winner: 'Thunder United' }
      ],
      semiFinals: [
        { home: 'Podstrana United', away: 'Coastal Warriors', homeScore: null, awayScore: null, winner: null },
        { home: 'Lightning', away: 'Thunder United', homeScore: null, awayScore: null, winner: null }
      ],
      final: [
        { home: 'TBD', away: 'TBD', homeScore: null, awayScore: null, winner: null }
      ]
    },
    veterans: {
      quarterFinals: [
        { home: 'Veterans FC', away: 'Golden Age', homeScore: 2, awayScore: 1, winner: 'Veterans FC' },
        { home: 'Old School', away: 'Experience FC', homeScore: 0, awayScore: 3, winner: 'Experience FC' },
        { home: 'Wisdom United', away: 'Senior Stars', homeScore: 1, awayScore: 1, winner: 'Senior Stars' },
        { home: 'Elite Veterans', away: 'Masters FC', homeScore: 2, awayScore: 0, winner: 'Elite Veterans' }
      ],
      semiFinals: [
        { home: 'Veterans FC', away: 'Experience FC', homeScore: null, awayScore: null, winner: null },
        { home: 'Senior Stars', away: 'Elite Veterans', homeScore: null, awayScore: null, winner: null }
      ],
      final: [
        { home: 'TBD', away: 'TBD', homeScore: null, awayScore: null, winner: null }
      ]
    },
    'war-veterans': {
      quarterFinals: [
        { home: 'Heroes United', away: 'Honor Guard', homeScore: 1, awayScore: 0, winner: 'Heroes United' },
        { home: 'Legacy Team', away: 'Brave Hearts', homeScore: 2, awayScore: 2, winner: 'Brave Hearts' },
        { home: 'Courage FC', away: 'Valor United', homeScore: 3, awayScore: 1, winner: 'Courage FC' },
        { home: 'Freedom FC', away: 'Pride United', homeScore: 0, awayScore: 1, winner: 'Pride United' }
      ],
      semiFinals: [
        { home: 'Heroes United', away: 'Brave Hearts', homeScore: null, awayScore: null, winner: null },
        { home: 'Courage FC', away: 'Pride United', homeScore: null, awayScore: null, winner: null }
      ],
      final: [
        { home: 'TBD', away: 'TBD', homeScore: null, awayScore: null, winner: null }
      ]
    }
  };

  const MatchBracket = ({ match, stage }: { match: any, stage: string }) => (
    <div className={`bg-white rounded-lg shadow-md p-4 min-w-48 ${match.winner ? 'border-l-4 border-green-500' : ''}`}>
      <div className="text-xs text-gray-500 mb-2 uppercase font-medium">{stage}</div>
      <div className="space-y-2">
        <div className={`flex justify-between items-center p-2 rounded ${match.winner === match.home ? 'bg-green-50 font-semibold' : 'bg-gray-50'}`}>
          <span className="text-sm">{match.home}</span>
          <span className="text-sm font-bold">{match.homeScore !== null ? match.homeScore : '-'}</span>
        </div>
        <div className={`flex justify-between items-center p-2 rounded ${match.winner === match.away ? 'bg-green-50 font-semibold' : 'bg-gray-50'}`}>
          <span className="text-sm">{match.away}</span>
          <span className="text-sm font-bold">{match.awayScore !== null ? match.awayScore : '-'}</span>
        </div>
      </div>
      {match.winner && (
        <div className="mt-2 text-xs text-green-600 font-semibold">
          Winner: {match.winner}
        </div>
      )}
    </div>
  );

  const currentBracket = bracketData[activeCategory as keyof typeof bracketData];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Category Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.id
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <IconComponent className="w-4 h-4" />
                {category.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bracket Display */}
      <div className="overflow-x-auto pb-6">
        <div className="flex justify-center items-center space-x-8 min-w-max">
          {/* Quarter Finals */}
          <div className="flex flex-col space-y-4">
            <h3 className="text-lg font-semibold text-center mb-4">Quarter Finals</h3>
            {currentBracket.quarterFinals.map((match, index) => (
              <MatchBracket key={index} match={match} stage="Quarter Final" />
            ))}
          </div>

          {/* Connecting Lines */}
          <div className="flex flex-col items-center space-y-8">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="w-8 h-px bg-gray-300"></div>
            ))}
          </div>

          {/* Semi Finals */}
          <div className="flex flex-col space-y-8">
            <h3 className="text-lg font-semibold text-center mb-4">Semi Finals</h3>
            {currentBracket.semiFinals.map((match, index) => (
              <MatchBracket key={index} match={match} stage="Semi Final" />
            ))}
          </div>

          {/* Connecting Lines */}
          <div className="flex flex-col items-center justify-center">
            <div className="w-8 h-px bg-gray-300"></div>
          </div>

          {/* Final */}
          <div className="flex flex-col justify-center">
            <h3 className="text-lg font-semibold text-center mb-4">Final</h3>
            <MatchBracket match={currentBracket.final[0]} stage="Final" />
            
            {/* Trophy for Winner */}
            <div className="mt-4 text-center">
              <Trophy className="w-8 h-8 mx-auto text-yellow-500" />
              <div className="text-sm font-semibold text-gray-600 mt-1">
                {currentBracket.final[0].winner || 'TBD'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-8 flex justify-center">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-50 border-l-4 border-green-500 rounded"></div>
              <span>Winner</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-50 rounded"></div>
              <span>Upcoming Match</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentBracket;
