
import React from 'react';
import { Trophy } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';

interface TournamentTreeProps {
  matches: BracketMatch[];
  onMatchClick?: (match: BracketMatch) => void;
}

const TournamentTree: React.FC<TournamentTreeProps> = ({ matches, onMatchClick }) => {
  // Group matches by rounds
  const rounds = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {} as Record<number, BracketMatch[]>);

  const getRoundName = (roundNum: number) => {
    const totalRounds = Object.keys(rounds).length;
    const roundNames: { [key: number]: string } = {
      [totalRounds]: 'Final',
      [totalRounds - 1]: 'Semifinals',
      [totalRounds - 2]: 'Quarterfinals',
      [totalRounds - 3]: 'Round of 16',
      [totalRounds - 4]: 'Round of 32',
      [totalRounds - 5]: 'Round of 64'
    };
    return roundNames[roundNum] || `Round ${roundNum}`;
  };

  const MatchBox: React.FC<{ match: BracketMatch }> = ({ match }) => {
    const hasWinner = match.status === 'finished' && 
      ((match.team_1_score || 0) !== (match.team_2_score || 0));
    
    const team1Wins = (match.team_1_score || 0) > (match.team_2_score || 0);
    
    return (
      <div 
        className="bg-white border-2 border-gray-300 rounded-lg shadow-sm w-48 cursor-pointer hover:shadow-md transition-all duration-200 relative"
        onClick={() => onMatchClick && onMatchClick(match)}
      >
        {/* Team 1 */}
        <div className={`flex justify-between items-center px-3 py-2 border-b ${
          hasWinner && team1Wins ? 'bg-green-50 border-green-200 font-semibold' : 'bg-gray-50'
        }`}>
          <span className={`text-sm truncate flex-1 ${
            hasWinner && team1Wins ? 'text-green-800 font-semibold' : 'text-gray-800'
          }`}>
            {match.team_1_name || 'TBD'}
          </span>
          <span className={`text-sm font-bold ml-2 min-w-[24px] text-center ${
            hasWinner && team1Wins ? 'text-green-600' : 'text-gray-600'
          }`}>
            {match.team_1_score !== undefined ? match.team_1_score : '-'}
          </span>
        </div>
        
        {/* Team 2 */}
        <div className={`flex justify-between items-center px-3 py-2 rounded-b-lg ${
          hasWinner && !team1Wins ? 'bg-green-50 font-semibold' : 'bg-white'
        }`}>
          <span className={`text-sm truncate flex-1 ${
            hasWinner && !team1Wins ? 'text-green-800 font-semibold' : 'text-gray-800'
          }`}>
            {match.team_2_name || 'TBD'}
          </span>
          <span className={`text-sm font-bold ml-2 min-w-[24px] text-center ${
            hasWinner && !team1Wins ? 'text-green-600' : 'text-gray-600'
          }`}>
            {match.team_2_score !== undefined ? match.team_2_score : '-'}
          </span>
        </div>
      </div>
    );
  };

  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  if (sortedRounds.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <h3 className="text-xl font-semibold mb-2 text-gray-700">No Bracket Available</h3>
        <p className="text-gray-500">The tournament bracket will appear here once matches are created.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile view */}
      <div className="block lg:hidden space-y-8 p-4">
        {sortedRounds.map((roundNum) => (
          <div key={roundNum} className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-bold text-center mb-6 text-gray-800">
              {getRoundName(roundNum)}
            </h3>
            <div className="space-y-4">
              {rounds[roundNum].map((match, index) => (
                <div key={`${match.position_1}-${match.position_2}-${index}`} className="flex justify-center">
                  <MatchBox match={match} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop view - Proper bracket with connecting lines */}
      <div className="hidden lg:block overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-8">
        <div className="min-w-[1200px] relative">
          <div className="flex justify-center items-start space-x-16">
            {sortedRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const matchCount = roundMatches.length;
              
              // Calculate vertical spacing based on round
              const getSpacing = (round: number) => {
                const spacing = Math.pow(2, round - 1) * 80;
                return Math.max(spacing, 80);
              };
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  {/* Round header */}
                  <div className="bg-white shadow-md rounded-lg px-4 py-2 mb-8 border-2 border-blue-200">
                    <h3 className="text-sm font-bold text-blue-800 whitespace-nowrap">
                      {getRoundName(roundNum)}
                    </h3>
                  </div>
                  
                  {/* Matches */}
                  <div 
                    className="flex flex-col justify-center items-center"
                    style={{ 
                      gap: `${getSpacing(roundNum)}px`,
                      minHeight: `${matchCount * getSpacing(roundNum) + 120}px`
                    }}
                  >
                    {roundMatches.map((match, matchIndex) => (
                      <div key={`${match.position_1}-${match.position_2}`} className="relative">
                        <MatchBox match={match} />
                        
                        {/* Connecting lines to next round */}
                        {roundIndex < sortedRounds.length - 1 && (
                          <div className="absolute left-full top-1/2 transform -translate-y-1/2">
                            {/* Horizontal line to the right */}
                            <div className="w-16 h-0.5 bg-blue-400"></div>
                            
                            {/* Vertical connector for pairs */}
                            {matchIndex % 2 === 0 && matchIndex + 1 < roundMatches.length && (
                              <div className="absolute left-16 top-0">
                                <div className="flex flex-col items-center">
                                  {/* Vertical line connecting two matches */}
                                  <div 
                                    className="w-0.5 bg-blue-400" 
                                    style={{ 
                                      height: `${getSpacing(roundNum) + 60}px`,
                                      transform: `translateY(-${getSpacing(roundNum) / 2 + 30}px)`
                                    }}
                                  ></div>
                                  {/* Horizontal line to next round */}
                                  <div 
                                    className="w-16 h-0.5 bg-blue-400"
                                    style={{ 
                                      transform: `translateY(-${getSpacing(roundNum) / 2 + 30}px)`
                                    }}
                                  ></div>
                                </div>
                              </div>
                            )}
                            
                            {/* Connection point for odd matches */}
                            {matchIndex % 2 === 1 && (
                              <div className="absolute left-16 top-0">
                                <div 
                                  className="w-0.5 h-0.5 bg-blue-400"
                                  style={{ 
                                    transform: `translateY(-${getSpacing(roundNum) / 2 + 30}px)`
                                  }}
                                ></div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Championship Trophy */}
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full p-8 inline-block shadow-lg border-4 border-yellow-300">
              <Trophy className="w-16 h-16 mx-auto text-white" />
            </div>
            <div className="text-2xl font-bold text-gray-700 mt-4">CHAMPION</div>
            <div className="text-gray-500 mt-2">Tournament Winner</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentTree;
