import React from 'react';
import { BracketMatch } from '@/types/bracket';
import MatchBox from './MatchBox';
import RoundHeader from './RoundHeader';
import BracketConnections from './BracketConnections';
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

  // Sort rounds in ascending order
  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  if (sortedRounds.length === 0) {
    return <EmptyBracket />;
  }

  const totalRounds = sortedRounds.length;
  const finalRound = Math.max(...sortedRounds);

  // Split matches for symmetric bracket layout
  const getMatchesLayout = () => {
    const layout = {
      leftSide: {} as Record<number, BracketMatch[]>,
      rightSide: {} as Record<number, BracketMatch[]>,
      center: {} as Record<number, BracketMatch[]>
    };

    sortedRounds.forEach(roundNum => {
      const roundMatches = rounds[roundNum];
      
      if (roundNum === finalRound) {
        // Final round goes in center
        layout.center[roundNum] = roundMatches;
      } else if (roundNum === finalRound - 1) {
        // Semifinals: split between left and right
        const half = Math.ceil(roundMatches.length / 2);
        layout.leftSide[roundNum] = roundMatches.slice(0, half);
        layout.rightSide[roundNum] = roundMatches.slice(half);
      } else {
        // Earlier rounds: split matches between left and right sides
        const half = Math.ceil(roundMatches.length / 2);
        layout.leftSide[roundNum] = roundMatches.slice(0, half);
        layout.rightSide[roundNum] = roundMatches.slice(half);
      }
    });

    return layout;
  };

  const { leftSide, rightSide, center } = getMatchesLayout();

  // Calculate match positions for proper alignment
  const calculateMatchPositions = (matches: BracketMatch[], isRightSide = false) => {
    const positions = {} as Record<number, number[]>;
    const matchesByRound = matches.reduce((acc, match) => {
      if (!acc[match.round]) acc[match.round] = [];
      acc[match.round].push(match);
      return acc;
    }, {} as Record<number, BracketMatch[]>);

    const rounds = Object.keys(matchesByRound).map(Number).sort((a, b) => a - b);
    
    if (rounds.length === 0) return positions;

    // Base spacing
    const baseSpacing = 80;
    
    // Start with the first round
    const firstRound = rounds[0];
    const firstRoundMatches = matchesByRound[firstRound].length;
    
    positions[firstRound] = [];
    for (let i = 0; i < firstRoundMatches; i++) {
      positions[firstRound].push(i * baseSpacing);
    }
    
    // Calculate positions for subsequent rounds
    for (let roundIndex = 1; roundIndex < rounds.length; roundIndex++) {
      const currentRound = rounds[roundIndex];
      const previousRound = rounds[roundIndex - 1];
      const currentMatches = matchesByRound[currentRound].length;
      
      positions[currentRound] = [];
      
      for (let i = 0; i < currentMatches; i++) {
        const feedingMatch1Index = i * 2;
        const feedingMatch2Index = i * 2 + 1;
        
        if (feedingMatch2Index < positions[previousRound].length) {
          const pos1 = positions[previousRound][feedingMatch1Index];
          const pos2 = positions[previousRound][feedingMatch2Index];
          positions[currentRound].push((pos1 + pos2) / 2);
        } else if (feedingMatch1Index < positions[previousRound].length) {
          positions[currentRound].push(positions[previousRound][feedingMatch1Index]);
        }
      }
    }
    
    return positions;
  };

  const leftPositions = calculateMatchPositions(Object.values(leftSide).flat());
  const rightPositions = calculateMatchPositions(Object.values(rightSide).flat());

  const renderSide = (sideMatches: Record<number, BracketMatch[]>, positions: Record<number, number[]>, isRightSide = false) => {
    const sideRounds = Object.keys(sideMatches).map(Number).sort((a, b) => isRightSide ? b - a : a - b);
    
    return sideRounds.map((roundNum, roundIndex) => {
      const roundMatches = sideMatches[roundNum];
      const isLastRound = roundNum === finalRound - 1; // Semifinals are last for sides
      
      return (
        <div key={`${isRightSide ? 'right' : 'left'}-${roundNum}`} className="flex flex-col items-center relative">
          <div className="mb-2 lg:mb-3">
            <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
          </div>
          
          <div className="relative" style={{ height: '480px', width: '150px' }}>
            {roundMatches.map((match, matchIndex) => {
              const topPosition = positions[roundNum]?.[matchIndex] || matchIndex * 80;
              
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
                  
                  {!isLastRound && (
                    <BracketConnections
                      matchIndex={matchIndex}
                      totalMatches={roundMatches.length}
                      spacing={80 * Math.pow(2, roundIndex)}
                      isLastRound={isLastRound}
                      isRightSide={isRightSide}
                      roundNumber={roundNum}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="w-full">
      <div className="overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-3 lg:p-4">
        <div className="min-w-max relative">
          <div className="flex items-start justify-center gap-3 lg:gap-5">
            {/* Left Side */}
            <div className="flex items-start gap-3 lg:gap-5">
              {renderSide(leftSide, leftPositions, false)}
            </div>
            
            {/* Center (Finals) */}
            {Object.keys(center).length > 0 && (
              <div className="flex flex-col items-center relative mx-8">
                <div className="mb-2 lg:mb-3">
                  <RoundHeader roundNum={finalRound} totalRounds={totalRounds} />
                </div>
                
                <div className="relative" style={{ height: '480px', width: '150px' }}>
                  {center[finalRound]?.map((match, matchIndex) => (
                    <div 
                      key={`${match.position_1}-${match.position_2}`} 
                      className="absolute"
                      style={{ 
                        top: '200px', // Center the final match
                        left: '0px'
                      }}
                    >
                      <MatchBox match={match} onMatchClick={onMatchClick} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Right Side */}
            <div className="flex items-start gap-3 lg:gap-5">
              {renderSide(rightSide, rightPositions, true)}
            </div>
          </div>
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
