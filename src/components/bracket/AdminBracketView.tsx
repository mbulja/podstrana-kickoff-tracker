
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import EditableMatchBox from './EditableMatchBox';
import RoundHeader from './RoundHeader';
import BracketConnections from './BracketConnections';
import EmptyBracket from './EmptyBracket';

interface AdminBracketViewProps {
  matches: BracketMatch[];
  onMatchUpdate?: (updatedMatch: BracketMatch) => void;
}

const AdminBracketView: React.FC<AdminBracketViewProps> = ({ 
  matches, 
  onMatchUpdate
}) => {
  // Group matches by rounds
  const rounds = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {} as Record<number, BracketMatch[]>);

  const handleMatchUpdate = (updatedMatch: BracketMatch) => {
    if (onMatchUpdate) {
      onMatchUpdate(updatedMatch);
    }
  };

  // Sort rounds in ascending order
  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  if (sortedRounds.length === 0) {
    return <EmptyBracket />;
  }

  const totalRounds = sortedRounds.length;
  const finalRound = Math.max(...sortedRounds);

  // Calculate match positions for proper alignment
  const calculateMatchPositions = (matches: BracketMatch[]) => {
    const positions = {} as Record<number, number[]>;
    const matchesByRound = matches.reduce((acc, match) => {
      if (!acc[match.round]) acc[match.round] = [];
      acc[match.round].push(match);
      return acc;
    }, {} as Record<number, BracketMatch[]>);

    const rounds = Object.keys(matchesByRound).map(Number).sort((a, b) => a - b);
    
    if (rounds.length === 0) return positions;

    // Base spacing - increased for Round 64
    const getBaseSpacing = (round: number) => {
      if (round === 1) return 120; // Increased spacing for Round 64
      return 80;
    };
    
    // Start with the first round
    const firstRound = rounds[0];
    const firstRoundMatches = matchesByRound[firstRound].length;
    const firstRoundSpacing = getBaseSpacing(firstRound);
    
    positions[firstRound] = [];
    for (let i = 0; i < firstRoundMatches; i++) {
      positions[firstRound].push(i * firstRoundSpacing);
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

  const matchPositions = calculateMatchPositions(matches);

  return (
    <div className="w-full">
      <div className="overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-3 lg:p-4">
        <div className="min-w-max relative">
          <div className="flex items-start justify-start gap-3 lg:gap-5">
            {sortedRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const isLastRound = roundNum === finalRound;
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  <div className="mb-2 lg:mb-3">
                    <RoundHeader roundNum={roundNum} totalRounds={totalRounds} />
                  </div>
                  
                  <div className="relative" style={{ height: '480px', width: '150px' }}>
                    {roundMatches.map((match, matchIndex) => {
                      const topPosition = matchPositions[roundNum]?.[matchIndex] || matchIndex * (roundNum === 1 ? 120 : 80);
                      
                      return (
                        <div 
                          key={`${match.position_1}-${match.position_2}`} 
                          className="absolute"
                          style={{ 
                            top: `${topPosition}px`,
                            left: '0px'
                          }}
                        >
                          <EditableMatchBox 
                            match={match} 
                            onUpdate={handleMatchUpdate}
                            isAdmin={true}
                          />
                          
                          {!isLastRound && (
                            <BracketConnections
                              matchIndex={matchIndex}
                              totalMatches={roundMatches.length}
                              spacing={(roundNum === 1 ? 120 : 80) * Math.pow(2, roundIndex)}
                              isLastRound={isLastRound}
                              isRightSide={false}
                              roundNumber={roundNum}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Instructions for mobile users */}
      <div className="block lg:hidden mt-4 text-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
        <p>← Scroll left and right to view the complete tournament bracket →</p>
        <p className="mt-1 font-medium text-blue-700">Click any match box to edit teams and scores</p>
      </div>
    </div>
  );
};

export default AdminBracketView;
