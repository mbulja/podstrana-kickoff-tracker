
import React from 'react';
import { Trophy } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';

interface BasketballBracketProps {
  matches: BracketMatch[];
  onMatchClick?: (match: BracketMatch) => void;
  isAdmin?: boolean;
}

const BasketballBracket: React.FC<BasketballBracketProps> = ({ 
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

  const getRoundName = (roundNum: number) => {
    const roundNames: { [key: number]: string } = {
      1: 'First Round',
      2: 'Second Round', 
      3: 'Sweet 16',
      4: 'Elite Eight',
      5: 'Final Four',
      6: 'Championship'
    };
    
    return roundNames[roundNum] || `Round ${roundNum}`;
  };

  const MatchBox: React.FC<{ match: BracketMatch; isLeft?: boolean }> = ({ match, isLeft = true }) => {
    const isEmpty = match.status === 'empty' || (!match.team_1_name && !match.team_2_name);
    
    if (isEmpty && !isAdmin) {
      return (
        <div className="bg-gray-50 rounded border border-dashed border-gray-300 w-40 h-12 mb-2 flex items-center justify-center">
          <span className="text-xs text-gray-400">TBD</span>
        </div>
      );
    }

    return (
      <div 
        className="bg-white border border-gray-300 w-40 mb-2 cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => onMatchClick && onMatchClick(match)}
      >
        {/* Team 1 */}
        <div className="flex justify-between items-center px-2 py-1 border-b border-gray-200 bg-gray-50">
          <span className="text-xs font-medium truncate flex-1">
            {match.team_1_name || 'TBD'}
          </span>
          <span className="text-xs font-bold ml-2 min-w-[20px] text-right">
            {match.team_1_score !== undefined ? match.team_1_score : '-'}
          </span>
        </div>
        
        {/* Team 2 */}
        <div className="flex justify-between items-center px-2 py-1">
          <span className="text-xs font-medium truncate flex-1">
            {match.team_2_name || 'TBD'}
          </span>
          <span className="text-xs font-bold ml-2 min-w-[20px] text-right">
            {match.team_2_score !== undefined ? match.team_2_score : '-'}
          </span>
        </div>
      </div>
    );
  };

  // Split first round into regions
  const round1Matches = rounds[1] || [];
  const topLeftRegion = round1Matches.slice(0, 8);   // 16 teams
  const bottomLeftRegion = round1Matches.slice(8, 16); // 16 teams
  const topRightRegion = round1Matches.slice(16, 24);  // 16 teams
  const bottomRightRegion = round1Matches.slice(24, 32); // 16 teams

  const round2Matches = rounds[2] || [];
  const round2Left = round2Matches.slice(0, 8);
  const round2Right = round2Matches.slice(8, 16);

  const round3Matches = rounds[3] || [];
  const round3Left = round3Matches.slice(0, 4);
  const round3Right = round3Matches.slice(4, 8);

  const round4Matches = rounds[4] || [];
  const round4Left = round4Matches.slice(0, 2);
  const round4Right = round4Matches.slice(2, 4);

  const round5Matches = rounds[5] || [];
  const finalMatch = rounds[6] || [];

  return (
    <div className="w-full overflow-x-auto bg-gray-50">
      {/* Mobile view - Stack regions vertically */}
      <div className="block lg:hidden p-4">
        <div className="space-y-8">
          {Object.entries(rounds).map(([roundNum, roundMatches]) => (
            <div key={roundNum}>
              <h3 className="text-lg font-bold text-center mb-4 text-gray-800">
                {getRoundName(parseInt(roundNum))}
              </h3>
              <div className="space-y-2">
                {roundMatches.map((match, matchIndex) => (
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

      {/* Desktop view - Basketball bracket style */}
      <div className="hidden lg:block">
        <div className="min-w-[1400px] p-8">
          {/* Round headers */}
          <div className="flex justify-between mb-4">
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(1)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(2)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(3)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(4)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(5)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(6)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(5)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(4)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(3)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(2)}</div>
            <div className="text-center font-bold text-gray-700 w-40">{getRoundName(1)}</div>
          </div>

          <div className="flex justify-between items-start">
            {/* Left side - First round (Top Left Region) */}
            <div className="flex flex-col space-y-4">
              {topLeftRegion.map((match, index) => (
                <MatchBox key={`tl-${index}`} match={match} />
              ))}
              <div className="h-8"></div>
              {bottomLeftRegion.map((match, index) => (
                <MatchBox key={`bl-${index}`} match={match} />
              ))}
            </div>

            {/* Left side - Second round */}
            <div className="flex flex-col justify-center space-y-8 mt-6">
              {round2Left.map((match, index) => (
                <MatchBox key={`r2l-${index}`} match={match} />
              ))}
            </div>

            {/* Left side - Third round */}
            <div className="flex flex-col justify-center space-y-16 mt-12">
              {round3Left.map((match, index) => (
                <MatchBox key={`r3l-${index}`} match={match} />
              ))}
            </div>

            {/* Left side - Fourth round */}
            <div className="flex flex-col justify-center space-y-32 mt-24">
              {round4Left.map((match, index) => (
                <MatchBox key={`r4l-${index}`} match={match} />
              ))}
            </div>

            {/* Final Four */}
            <div className="flex flex-col justify-center space-y-64 mt-48">
              {round5Matches.map((match, index) => (
                <MatchBox key={`r5-${index}`} match={match} />
              ))}
            </div>

            {/* Championship */}
            <div className="flex flex-col justify-center mt-64">
              {finalMatch.map((match, index) => (
                <div key={`final-${index}`} className="relative">
                  <MatchBox match={match} />
                  <Trophy className="w-8 h-8 text-yellow-500 mx-auto mt-2" />
                </div>
              ))}
            </div>

            {/* Right side - Mirror structure */}
            <div className="flex flex-col justify-center space-y-64 mt-48">
              {round5Matches.slice().reverse().map((match, index) => (
                <MatchBox key={`r5r-${index}`} match={match} />
              ))}
            </div>

            <div className="flex flex-col justify-center space-y-32 mt-24">
              {round4Right.map((match, index) => (
                <MatchBox key={`r4r-${index}`} match={match} />
              ))}
            </div>

            <div className="flex flex-col justify-center space-y-16 mt-12">
              {round3Right.map((match, index) => (
                <MatchBox key={`r3r-${index}`} match={match} />
              ))}
            </div>

            <div className="flex flex-col justify-center space-y-8 mt-6">
              {round2Right.map((match, index) => (
                <MatchBox key={`r2r-${index}`} match={match} />
              ))}
            </div>

            {/* Right side - First round */}
            <div className="flex flex-col space-y-4">
              {topRightRegion.map((match, index) => (
                <MatchBox key={`tr-${index}`} match={match} />
              ))}
              <div className="h-8"></div>
              {bottomRightRegion.map((match, index) => (
                <MatchBox key={`br-${index}`} match={match} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasketballBracket;
