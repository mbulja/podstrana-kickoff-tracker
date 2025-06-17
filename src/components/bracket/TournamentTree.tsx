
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

  // Calculate match positions for proper bracket alignment
  const calculateMatchPositions = () => {
    const positions = {} as Record<number, number[]>;
    
    // Start with the first round - evenly spaced
    const firstRoundMatches = rounds[sortedRounds[0]].length;
    const baseSpacing = 160; // Base spacing between matches
    
    positions[sortedRounds[0]] = [];
    for (let i = 0; i < firstRoundMatches; i++) {
      positions[sortedRounds[0]].push(i * baseSpacing);
    }
    
    // For each subsequent round, position matches in the middle of their feeding pairs
    for (let roundIndex = 1; roundIndex < sortedRounds.length; roundIndex++) {
      const currentRound = sortedRounds[roundIndex];
      const previousRound = sortedRounds[roundIndex - 1];
      const currentMatches = rounds[currentRound].length;
      
      positions[currentRound] = [];
      
      for (let i = 0; i < currentMatches; i++) {
        // Each match in current round is fed by two matches from previous round
        const feedingMatch1Index = i * 2;
        const feedingMatch2Index = i * 2 + 1;
        
        if (feedingMatch2Index < positions[previousRound].length) {
          // Position in the middle of the two feeding matches
          const pos1 = positions[previousRound][feedingMatch1Index];
          const pos2 = positions[previousRound][feedingMatch2Index];
          positions[currentRound].push((pos1 + pos2) / 2);
        } else if (feedingMatch1Index < positions[previousRound].length) {
          // If only one feeding match, use its position
          positions[currentRound].push(positions[previousRound][feedingMatch1Index]);
        }
      }
    }
    
    return positions;
  };

  const matchPositions = calculateMatchPositions();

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
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  {/* Round header */}
                  <div className="mb-4 lg:mb-8">
                    <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
                  </div>
                  
                  {/* Matches container with absolute positioning */}
                  <div className="relative" style={{ height: '800px', width: '200px' }}>
                    {roundMatches.map((match, matchIndex) => {
                      const topPosition = matchPositions[roundNum]?.[matchIndex] || matchIndex * 160;
                      
                      return (
                        <div 
                          key={`${match.position_1}-${match.position_2}`} 
                          className="absolute"
                          style={{ 
                            top: `${topPosition}px`,
                            left: '0px'
                          }}
                        >
                          <MatchBox match={match} onMatchClick={onMatchClick} />
                          
                          {/* Connecting lines to next round */}
                          <BracketConnections
                            matchIndex={matchIndex}
                            totalMatches={roundMatches.length}
                            spacing={160}
                            isLastRound={isLastRound}
                          />
                        </div>
                      );
                    })}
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
