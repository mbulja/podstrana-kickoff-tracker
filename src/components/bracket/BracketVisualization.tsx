
import React from 'react';
import { Trophy } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';

interface BracketVisualizationProps {
  matches: BracketMatch[];
  onMatchClick?: (match: BracketMatch) => void;
  isAdmin?: boolean;
}

const BracketVisualization: React.FC<BracketVisualizationProps> = ({ 
  matches, 
  onMatchClick,
  isAdmin = false 
}) => {
  // Group matches by rounds
  const rounds = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {} as Record<number, BracketMatch[]>);

  const sortedRounds = Object.keys(rounds).sort((a, b) => parseInt(a) - parseInt(b));

  const getRoundName = (roundNum: number, totalRounds: number) => {
    const roundNames: { [key: number]: string } = {
      1: 'Round of 64',
      2: 'Round of 32', 
      3: 'Round of 16',
      4: 'Quarterfinals',
      5: 'Semifinals',
      6: 'Final'
    };
    
    return roundNames[roundNum] || `Round ${roundNum}`;
  };

  const MatchBox: React.FC<{ match: BracketMatch; roundIndex: number; matchIndex: number }> = ({ 
    match, 
    roundIndex, 
    matchIndex 
  }) => {
    const isEmpty = match.status === 'empty';
    
    if (isEmpty && !isAdmin) return <div className="h-20 mb-4" />; // Placeholder spacing

    return (
      <div className="relative mb-4">
        <div 
          className={`bg-white rounded-lg border-2 shadow-sm min-w-[200px] transition-all duration-200 ${
            isEmpty ? 'border-dashed border-gray-300 bg-gray-50' : 'border-gray-200 hover:shadow-md'
          } ${isAdmin ? 'cursor-pointer' : ''}`}
          onClick={() => onMatchClick && onMatchClick(match)}
        >
          {isEmpty ? (
            <div className="p-4 text-center text-gray-400">
              <div className="text-sm">TBD</div>
            </div>
          ) : (
            <div className="p-3">
              {/* Team 1 */}
              <div className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded-t border-b">
                <span className="font-medium text-sm truncate max-w-[120px]">
                  {match.team_1_name || 'TBD'}
                </span>
                <span className="font-bold text-blue-600 min-w-[20px] text-right">
                  {match.team_1_score || 0}
                </span>
              </div>
              
              {/* Team 2 */}
              <div className="flex justify-between items-center py-2 px-3 bg-red-50 rounded-b">
                <span className="font-medium text-sm truncate max-w-[120px]">
                  {match.team_2_name || 'TBD'}
                </span>
                <span className="font-bold text-red-600 min-w-[20px] text-right">
                  {match.team_2_score || 0}
                </span>
              </div>
              
              {/* Status */}
              <div className="mt-2 text-center">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  match.status === 'finished' ? 'bg-green-100 text-green-700' :
                  match.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 
                  'bg-gray-100 text-gray-700'
                }`}>
                  {match.status === 'finished' ? 'FINISHED' : 
                   match.status === 'scheduled' ? 'SCHEDULED' : 'TBD'}
                </span>
              </div>
            </div>
          )}
        </div>
        
        {/* Connecting line to next round */}
        {roundIndex < sortedRounds.length - 1 && !isEmpty && (
          <div className="absolute left-full top-1/2 w-8 md:w-12">
            <div className="h-px bg-gray-400 w-full transform -translate-y-px" />
            <div className="absolute right-0 top-0 w-px h-8 bg-gray-400 transform -translate-y-4" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full">
      {/* Mobile view */}
      <div className="block md:hidden">
        <div className="space-y-8">
          {sortedRounds.map((roundNum, roundIndex) => (
            <div key={roundNum}>
              <h3 className="text-lg font-bold text-center mb-4 text-gray-800">
                {getRoundName(parseInt(roundNum), sortedRounds.length)}
              </h3>
              <div className="space-y-4">
                {rounds[parseInt(roundNum)].map((match, matchIndex) => (
                  <MatchBox 
                    key={`${match.position_1}-${match.position_2}`}
                    match={match}
                    roundIndex={roundIndex}
                    matchIndex={matchIndex}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop view */}
      <div className="hidden md:block overflow-x-auto">
        <div className="flex items-start space-x-8 min-w-max px-4 py-8">
          {sortedRounds.map((roundNum, roundIndex) => (
            <div key={roundNum} className="relative">
              <h3 className="text-lg font-bold text-center mb-6 sticky top-0 bg-white py-2 z-10 text-gray-800">
                {getRoundName(parseInt(roundNum), sortedRounds.length)}
              </h3>
              <div className="space-y-8">
                {rounds[parseInt(roundNum)].map((match, matchIndex) => (
                  <MatchBox 
                    key={`${match.position_1}-${match.position_2}`}
                    match={match}
                    roundIndex={roundIndex}
                    matchIndex={matchIndex}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Championship Trophy */}
      <div className="mt-12 text-center">
        <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-3" />
        <div className="text-2xl font-bold text-gray-700">Champion</div>
      </div>
    </div>
  );
};

export default BracketVisualization;
