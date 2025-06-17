
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import MatchBox from './MatchBox';
import RoundHeader from './RoundHeader';
import BracketConnections from './BracketConnections';
import ChampionshipTrophy from './ChampionshipTrophy';
import EmptyBracket from './EmptyBracket';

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

  // Sort rounds in ascending order (1, 2, 3, 4, 5, 6) for traditional bracket left-to-right
  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  if (sortedRounds.length === 0) {
    return <EmptyBracket />;
  }

  const totalRounds = sortedRounds.length;

  return (
    <div className="w-full">
      {/* Horizontal scrollable bracket for all screen sizes */}
      <div className="overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-4 lg:p-8">
        <div className="min-w-max relative">
          {/* Traditional bracket layout: early rounds (more teams) on left, later rounds (fewer teams) on right */}
          <div className="flex items-start gap-8 lg:gap-16">
            {sortedRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const isLastRound = roundIndex === sortedRounds.length - 1;
              
              // Calculate vertical spacing - increases for later rounds as teams are eliminated
              // Early rounds (Round 64, 32) have tight spacing, later rounds spread out more
              const baseSpacing = window.innerWidth < 1024 ? 20 : 40; // Smaller spacing on mobile
              const spacing = Math.max(baseSpacing, Math.pow(2, roundIndex) * baseSpacing);
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  {/* Round header */}
                  <div className="mb-4 lg:mb-8">
                    <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
                  </div>
                  
                  {/* Matches container */}
                  <div 
                    className="flex flex-col justify-center"
                    style={{ 
                      gap: `${spacing}px`,
                    }}
                  >
                    {roundMatches.map((match, matchIndex) => (
                      <div 
                        key={`${match.position_1}-${match.position_2}`} 
                        className="relative"
                      >
                        <MatchBox match={match} onMatchClick={onMatchClick} />
                        
                        {/* Connecting lines to next round */}
                        <BracketConnections
                          matchIndex={matchIndex}
                          totalMatches={roundMatches.length}
                          spacing={spacing}
                          isLastRound={isLastRound}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          
          {/* Championship Trophy */}
          <ChampionshipTrophy />
        </div>
      </div>

      {/* Instructions for mobile users */}
      <div className="block lg:hidden mt-4 text-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
        <p>← Scroll left and right to view the complete tournament bracket →</p>
      </div>
    </div>
  );
};

export default TournamentTree;
