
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

  // Sort rounds in DESCENDING order (6, 5, 4, 3, 2, 1) for traditional bracket left-to-right
  // This puts Round 64 (round 1) on the left, Round 32 (round 2) next, etc.
  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b); // Keep ascending for proper tournament flow

  if (sortedRounds.length === 0) {
    return <EmptyBracket />;
  }

  const totalRounds = sortedRounds.length;

  return (
    <div className="w-full">
      {/* Mobile view - Stack rounds vertically */}
      <div className="block lg:hidden space-y-8 p-4">
        {sortedRounds.map((roundNum) => (
          <div key={roundNum} className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-bold text-center mb-6 text-gray-800">
              <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
            </h3>
            <div className="space-y-4">
              {rounds[roundNum].map((match, index) => (
                <div key={`${match.position_1}-${match.position_2}-${index}`} className="flex justify-center">
                  <MatchBox match={match} onMatchClick={onMatchClick} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop view - Traditional horizontal bracket layout */}
      <div className="hidden lg:block overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-8">
        <div className="min-w-max relative">
          {/* Traditional bracket layout: early rounds (more teams) on left, later rounds (fewer teams) on right */}
          <div className="flex items-start gap-16">
            {sortedRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const isLastRound = roundIndex === sortedRounds.length - 1;
              
              // Calculate vertical spacing - increases for later rounds as teams are eliminated
              // Early rounds (Round 64, 32) have tight spacing, later rounds spread out more
              const spacing = Math.max(40, Math.pow(2, roundIndex) * 40);
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  {/* Round header */}
                  <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
                  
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
    </div>
  );
};

export default TournamentTree;
