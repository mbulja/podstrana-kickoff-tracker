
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
    const roundNames: { [key: number]: string } = {
      1: 'First Round',
      2: 'Second Round', 
      3: 'Round of 16',
      4: 'Quarterfinals',
      5: 'Semifinals',
      6: 'Final'
    };
    return roundNames[roundNum] || `Round ${roundNum}`;
  };

  const MatchBox: React.FC<{ match: BracketMatch }> = ({ match }) => {
    const hasWinner = match.status === 'finished' && 
      ((match.team_1_score || 0) !== (match.team_2_score || 0));
    
    const team1Wins = (match.team_1_score || 0) > (match.team_2_score || 0);
    
    // Show all matches, even empty ones, to maintain bracket structure
    return (
      <div 
        className="bg-white border-2 border-gray-200 rounded-lg shadow-sm w-56 mb-6 cursor-pointer hover:shadow-md transition-all duration-200"
        onClick={() => onMatchClick && onMatchClick(match)}
      >
        {/* Team 1 */}
        <div className={`flex justify-between items-center px-4 py-3 border-b-2 ${
          hasWinner && team1Wins ? 'bg-green-50 border-green-200 font-bold' : 'bg-gray-50 border-gray-200'
        }`}>
          <span className={`text-sm font-medium truncate flex-1 ${
            hasWinner && team1Wins ? 'text-green-800' : 'text-gray-800'
          }`}>
            {match.team_1_name || 'TBD'}
          </span>
          <span className={`text-lg font-bold ml-3 min-w-[32px] text-center ${
            hasWinner && team1Wins ? 'text-green-600' : 'text-gray-600'
          }`}>
            {match.team_1_score !== undefined ? match.team_1_score : '-'}
          </span>
        </div>
        
        {/* Team 2 */}
        <div className={`flex justify-between items-center px-4 py-3 ${
          hasWinner && !team1Wins ? 'bg-green-50 font-bold' : 'bg-white'
        }`}>
          <span className={`text-sm font-medium truncate flex-1 ${
            hasWinner && !team1Wins ? 'text-green-800' : 'text-gray-800'
          }`}>
            {match.team_2_name || 'TBD'}
          </span>
          <span className={`text-lg font-bold ml-3 min-w-[32px] text-center ${
            hasWinner && !team1Wins ? 'text-green-600' : 'text-gray-600'
          }`}>
            {match.team_2_score !== undefined ? match.team_2_score : '-'}
          </span>
        </div>
        
        {/* Status indicator */}
        <div className="px-4 py-2 text-center bg-gray-50">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            match.status === 'finished' ? 'bg-green-100 text-green-700' :
            match.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 
            'bg-gray-100 text-gray-700'
          }`}>
            {match.status === 'finished' ? 'FINISHED' : 
             match.status === 'scheduled' ? 'SCHEDULED' : 'TBD'}
          </span>
        </div>
      </div>
    );
  };

  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="w-full">
      {/* Mobile view */}
      <div className="block xl:hidden space-y-8 p-4">
        {sortedRounds.map((roundNum) => (
          <div key={roundNum} className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-xl font-bold text-center mb-6 text-gray-800">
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

      {/* Desktop view - Tournament bracket layout */}
      <div className="hidden xl:block overflow-x-auto bg-gray-50 rounded-xl p-8">
        <div className="min-w-[1400px]">
          <div className="flex justify-between items-start">
            {sortedRounds.map((roundNum, roundIndex) => (
              <div key={roundNum} className="flex flex-col items-center relative">
                {/* Round header */}
                <div className="sticky top-0 bg-white shadow-sm rounded-lg px-4 py-2 mb-8 z-10">
                  <h3 className="text-lg font-bold text-gray-800 whitespace-nowrap">
                    {getRoundName(roundNum)}
                  </h3>
                </div>
                
                {/* Matches with dynamic spacing */}
                <div className="flex flex-col items-center" style={{
                  gap: roundNum === 1 ? '24px' : 
                       roundNum === 2 ? '96px' :
                       roundNum === 3 ? '216px' :
                       roundNum === 4 ? '456px' :
                       roundNum === 5 ? '936px' : '936px'
                }}>
                  {rounds[roundNum].map((match, matchIndex) => (
                    <div key={`${match.position_1}-${match.position_2}`} className="relative">
                      <MatchBox match={match} />
                      
                      {/* Connecting lines to next round */}
                      {roundIndex < sortedRounds.length - 1 && (
                        <div className="absolute left-full top-1/2 transform -translate-y-1/2">
                          {/* Horizontal line */}
                          <div className="w-8 h-0.5 bg-blue-400"></div>
                          
                          {/* Vertical connector for match pairs */}
                          {matchIndex % 2 === 0 && matchIndex + 1 < rounds[roundNum].length && (
                            <div className="absolute left-8 top-0" style={{
                              transform: `translateY(-${48 + (roundNum - 1) * 60}px)`
                            }}>
                              <div className="flex flex-col items-center">
                                <div 
                                  className="w-0.5 bg-blue-400" 
                                  style={{ height: `${96 + (roundNum - 1) * 120}px` }}
                                ></div>
                                <div className="w-8 h-0.5 bg-blue-400"></div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* Championship Trophy */}
          <div className="mt-16 text-center">
            <div className="bg-yellow-50 rounded-full p-6 inline-block">
              <Trophy className="w-20 h-20 mx-auto text-yellow-500 mb-3" />
            </div>
            <div className="text-3xl font-bold text-gray-700 mt-4">Champion</div>
            <div className="text-gray-500 mt-2">Winner of the tournament</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentTree;
