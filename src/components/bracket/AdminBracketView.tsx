
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import MatchBox from './MatchBox';
import BracketConnections from './BracketConnections';
import ChampionshipTrophy from './ChampionshipTrophy';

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

  // Sort rounds for left side
  const leftRounds = Object.keys(rounds)
    .map(Number)
    .filter(round => round <= 3)
    .sort((a, b) => a - b);

  // Sort rounds for right side (semifinals and final in reverse)
  const rightRounds = Object.keys(rounds)
    .map(Number)
    .filter(round => round > 3)
    .sort((a, b) => b - a);

  const finalRound = Math.max(...Object.keys(rounds).map(Number));

  // Calculate match positions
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

  if (Object.keys(rounds).length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <h3 className="text-xl font-semibold mb-2 text-gray-700">No Tournament Bracket Yet</h3>
        <p className="text-gray-500">Generate a new bracket to start editing matches.</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="overflow-x-auto bg-gradient-to-br from-blue-50 to-white rounded-xl p-3 lg:p-4">
        <div className="min-w-max relative flex items-start justify-center">
          
          {/* Left side rounds */}
          <div className="flex items-start gap-3 lg:gap-5">
            {leftRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const isLastLeftRound = roundNum === Math.max(...leftRounds);
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  <div className="mb-2 lg:mb-3 text-center">
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                      {roundNum === 1 && 'Round of 64'}
                      {roundNum === 2 && 'Round of 32'}  
                      {roundNum === 3 && 'Round of 16'}
                    </div>
                  </div>
                  
                  <div className="relative" style={{ height: '1000px', width: '200px' }}>
                    {roundMatches.map((match, matchIndex) => {
                      const topPosition = matchPositions[roundNum]?.[matchIndex] || matchIndex * 80;
                      
                      return (
                        <div key={`${match.position_1}-${match.position_2}`} className="absolute" style={{ top: `${topPosition}px`, left: '0px' }}>
                          <MatchBox 
                            match={match}
                            onClick={() => handleMatchUpdate(match)}
                            isEditable={true}
                          />
                          <BracketConnections 
                            matchIndex={matchIndex}
                            totalMatches={roundMatches.length}
                            spacing={roundNum === 1 ? 120 : 80}
                            isLastRound={isLastLeftRound}
                            roundNumber={roundNum}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Championship Trophy in the center */}
          <div className="mx-4 lg:mx-8 flex items-center" style={{ marginTop: '200px' }}>
            <ChampionshipTrophy winner={matches.find(m => m.round === finalRound)?.team_1_name} />
          </div>

          {/* Right side rounds */}
          <div className="flex items-start gap-3 lg:gap-5">
            {rightRounds.map((roundNum, roundIndex) => {
              const roundMatches = rounds[roundNum];
              const isLastRightRound = roundNum === finalRound;
              
              return (
                <div key={roundNum} className="flex flex-col items-center relative">
                  <div className="mb-2 lg:mb-3 text-center">
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                      {roundNum === 4 && 'Quarterfinals'}
                      {roundNum === 5 && 'Semifinals'}
                      {roundNum === 6 && 'Championship'}
                    </div>
                  </div>
                  
                  <div className="relative" style={{ height: '1000px', width: '200px' }}>
                    {roundMatches.map((match, matchIndex) => {
                      const topPosition = matchPositions[roundNum]?.[matchIndex] || matchIndex * 80;
                      
                      return (
                        <div key={`${match.position_1}-${match.position_2}`} className="absolute" style={{ top: `${topPosition}px`, left: '0px' }}>
                          <MatchBox 
                            match={match}
                            onClick={() => handleMatchUpdate(match)}
                            isEditable={true}
                          />
                          <BracketConnections 
                            matchIndex={matchIndex}
                            totalMatches={roundMatches.length}
                            spacing={80}
                            isLastRound={isLastRightRound}
                            isRightSide={true}
                            roundNumber={roundNum}
                          />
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
        <p>← Scroll left and right to view all tournament rounds →</p>
        <p className="mt-1 font-medium text-blue-700">Click any match box to edit teams and scores</p>
      </div>
    </div>
  );
};

export default AdminBracketView;
