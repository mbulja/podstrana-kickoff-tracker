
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

  const getRoundName = (roundNum: number) => {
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

  const MatchBox: React.FC<{ match: BracketMatch; isTop?: boolean }> = ({ match, isTop = false }) => {
    const isEmpty = match.status === 'empty' || (!match.team_1_name && !match.team_2_name);
    
    if (isEmpty && !isAdmin) {
      return (
        <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 min-w-[180px] p-3 mb-4">
          <div className="text-center text-gray-400 py-2">
            <div className="text-sm">TBD vs TBD</div>
          </div>
        </div>
      );
    }

    return (
      <div className="relative mb-4">
        <div 
          className="bg-white rounded-lg border-2 border-gray-200 shadow-sm min-w-[180px] transition-all duration-200 hover:shadow-md"
          onClick={() => onMatchClick && onMatchClick(match)}
        >
          <div className="p-2">
            {/* Team 1 */}
            <div className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded-t border-b">
              <span className="font-medium text-sm truncate max-w-[120px]">
                {match.team_1_name || 'TBD'}
              </span>
              <span className="font-bold text-blue-600 min-w-[20px] text-right">
                {match.team_1_score !== undefined ? match.team_1_score : '-'}
              </span>
            </div>
            
            {/* Team 2 */}
            <div className="flex justify-between items-center py-2 px-3 bg-red-50 rounded-b">
              <span className="font-medium text-sm truncate max-w-[120px]">
                {match.team_2_name || 'TBD'}
              </span>
              <span className="font-bold text-red-600 min-w-[20px] text-right">
                {match.team_2_score !== undefined ? match.team_2_score : '-'}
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
        </div>
      </div>
    );
  };

  // Split Round of 64 matches into two sides (top 16 and bottom 16)
  const round1Matches = rounds[1] || [];
  const topMatches = round1Matches.slice(0, 16);
  const bottomMatches = round1Matches.slice(16, 32);

  return (
    <div className="w-full">
      {/* Mobile view - Stack rounds vertically */}
      <div className="block lg:hidden">
        <div className="space-y-8">
          {sortedRounds.map((roundNum) => (
            <div key={roundNum}>
              <h3 className="text-lg font-bold text-center mb-4 text-gray-800">
                {getRoundName(parseInt(roundNum))}
              </h3>
              <div className="space-y-4">
                {rounds[parseInt(roundNum)].map((match, matchIndex) => (
                  <MatchBox 
                    key={`${match.position_1}-${match.position_2}-${matchIndex}`}
                    match={match}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop view - Tournament bracket style */}
      <div className="hidden lg:block overflow-x-auto">
        <div className="min-w-[1200px] p-8">
          {/* Round of 64 - Split layout */}
          {round1Matches.length > 0 && (
            <div className="flex justify-between mb-12">
              {/* Top bracket */}
              <div className="w-[45%]">
                <h3 className="text-lg font-bold text-center mb-6 text-gray-800">
                  Round of 64 - Top Half
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {topMatches.map((match, index) => (
                    <div key={`top-${index}`} className="relative">
                      <MatchBox match={match} isTop={true} />
                      {/* Connecting line */}
                      {index % 2 === 1 && (
                        <div className="absolute -left-4 top-1/2 w-8 h-px bg-gray-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Center space */}
              <div className="w-[10%] flex items-center justify-center">
                <div className="text-2xl font-bold text-gray-400 transform rotate-90">
                  BRACKET
                </div>
              </div>

              {/* Bottom bracket */}
              <div className="w-[45%]">
                <h3 className="text-lg font-bold text-center mb-6 text-gray-800">
                  Round of 64 - Bottom Half
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {bottomMatches.map((match, index) => (
                    <div key={`bottom-${index}`} className="relative">
                      <MatchBox match={match} />
                      {/* Connecting line */}
                      {index % 2 === 0 && (
                        <div className="absolute -right-4 top-1/2 w-8 h-px bg-gray-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Remaining rounds - Centered */}
          <div className="flex justify-center">
            <div className="flex items-start space-x-8">
              {sortedRounds.slice(1).map((roundNum, roundIndex) => (
                <div key={roundNum} className="relative">
                  <h3 className="text-lg font-bold text-center mb-6 text-gray-800">
                    {getRoundName(parseInt(roundNum))}
                  </h3>
                  <div className="space-y-8">
                    {rounds[parseInt(roundNum)].map((match, matchIndex) => (
                      <div key={`${match.position_1}-${match.position_2}`} className="relative">
                        <MatchBox match={match} />
                        {/* Connecting line to next round */}
                        {roundIndex < sortedRounds.slice(1).length - 1 && (
                          <div className="absolute left-full top-1/2 w-8 h-px bg-gray-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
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
