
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
    
    // Don't show empty matches in client view
    if (match.status === 'empty' || (!match.team_1_name && !match.team_2_name)) {
      return (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg w-48 mb-4 p-3">
          <div className="text-center text-gray-400 py-4">
            <div className="text-sm">TBD vs TBD</div>
          </div>
        </div>
      );
    }
    
    return (
      <div 
        className="bg-white border-2 border-gray-200 rounded-lg shadow-sm w-48 mb-4 cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => onMatchClick && onMatchClick(match)}
      >
        {/* Team 1 */}
        <div className={`flex justify-between items-center px-3 py-2 border-b ${
          hasWinner && team1Wins ? 'bg-green-50 border-green-200' : 'bg-gray-50'
        }`}>
          <span className={`text-sm font-medium truncate flex-1 ${
            hasWinner && team1Wins ? 'text-green-800 font-bold' : ''
          }`}>
            {match.team_1_name || 'TBD'}
          </span>
          <span className={`text-sm font-bold ml-2 min-w-[24px] text-right ${
            hasWinner && team1Wins ? 'text-green-600' : ''
          }`}>
            {match.team_1_score !== undefined ? match.team_1_score : '-'}
          </span>
        </div>
        
        {/* Team 2 */}
        <div className={`flex justify-between items-center px-3 py-2 ${
          hasWinner && !team1Wins ? 'bg-green-50' : ''
        }`}>
          <span className={`text-sm font-medium truncate flex-1 ${
            hasWinner && !team1Wins ? 'text-green-800 font-bold' : ''
          }`}>
            {match.team_2_name || 'TBD'}
          </span>
          <span className={`text-sm font-bold ml-2 min-w-[24px] text-right ${
            hasWinner && !team1Wins ? 'text-green-600' : ''
          }`}>
            {match.team_2_score !== undefined ? match.team_2_score : '-'}
          </span>
        </div>
        
        {/* Status indicator */}
        <div className="px-3 py-1 text-center">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            match.status === 'finished' ? 'bg-green-100 text-green-700' :
            match.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : 
            'bg-gray-100 text-gray-700'
          }`}>
            {match.status === 'finished' ? 'FINAL' : 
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
      {/* Mobile view - Stack vertically */}
      <div className="block lg:hidden space-y-8 p-4">
        {sortedRounds.map((roundNum) => (
          <div key={roundNum}>
            <h3 className="text-lg font-bold text-center mb-4 text-gray-800">
              {getRoundName(roundNum)}
            </h3>
            <div className="space-y-4">
              {rounds[roundNum].map((match, index) => (
                <MatchBox key={`${match.position_1}-${match.position_2}-${index}`} match={match} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop view - Tournament bracket layout */}
      <div className="hidden lg:block overflow-x-auto">
        <div className="min-w-[1200px] p-8">
          <div className="flex justify-center items-start space-x-12">
            {sortedRounds.map((roundNum, roundIndex) => (
              <div key={roundNum} className="flex flex-col items-center">
                {/* Round header */}
                <h3 className="text-lg font-bold mb-6 text-gray-800 sticky top-0 bg-white z-10 py-2">
                  {getRoundName(roundNum)}
                </h3>
                
                {/* Matches */}
                <div className="flex flex-col items-center" style={{
                  gap: roundNum === 1 ? '16px' : 
                       roundNum === 2 ? '64px' :
                       roundNum === 3 ? '144px' :
                       roundNum === 4 ? '304px' :
                       roundNum === 5 ? '624px' : '624px'
                }}>
                  {rounds[roundNum].map((match, matchIndex) => (
                    <div key={`${match.position_1}-${match.position_2}`} className="relative">
                      <MatchBox match={match} />
                      
                      {/* Connecting lines to next round */}
                      {roundIndex < sortedRounds.length - 1 && (
                        <>
                          {/* Horizontal line to the right */}
                          <div className="absolute left-full top-1/2 transform -translate-y-1/2">
                            <div className="w-12 h-0.5 bg-gray-400"></div>
                          </div>
                          
                          {/* Vertical connecting lines for pairing matches */}
                          {matchIndex % 2 === 0 && matchIndex + 1 < rounds[roundNum].length && (
                            <div className="absolute left-full top-1/2 transform -translate-y-1/2" style={{ left: '240px' }}>
                              <div className="flex flex-col items-center">
                                <div className={`w-0.5 bg-gray-400`} style={{ height: `${32 + (roundNum - 1) * 40}px` }}></div>
                                <div className="w-12 h-0.5 bg-gray-400"></div>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          
          {/* Championship Trophy */}
          <div className="mt-12 text-center">
            <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-3" />
            <div className="text-2xl font-bold text-gray-700">Champion</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentTree;
