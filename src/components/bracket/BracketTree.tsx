
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import EditableMatchBox from './EditableMatchBox';
import BasketballBracket from './BasketballBracket';

interface BracketTreeProps {
  matches: BracketMatch[];
  onMatchClick?: (match: BracketMatch) => void;
  onMatchUpdate?: (updatedMatch: BracketMatch) => void;
  isAdmin?: boolean;
}

const BracketTree: React.FC<BracketTreeProps> = ({ 
  matches, 
  onMatchClick, 
  onMatchUpdate,
  isAdmin = false 
}) => {
  // For admin view, use the existing editable layout
  if (isAdmin) {
    // Group matches by rounds
    const rounds = matches.reduce((acc, match) => {
      if (!acc[match.round]) acc[match.round] = [];
      acc[match.round].push(match);
      return acc;
    }, {} as Record<number, BracketMatch[]>);

    const roundNames = {
      1: 'Round of 64',
      2: 'Round of 32', 
      3: 'Round of 16',
      4: 'Quarterfinals',
      5: 'Semifinals',
      6: 'Final'
    };

    const handleMatchUpdate = (updatedMatch: BracketMatch) => {
      if (onMatchUpdate) {
        onMatchUpdate(updatedMatch);
      }
    };

    return (
      <div className="overflow-x-auto pb-6">
        <div className="flex justify-start items-start space-x-8 min-w-max px-4">
          {Object.entries(rounds).map(([roundNum, roundMatches]) => (
            <div key={roundNum} className="flex flex-col">
              <h3 className="text-lg font-semibold text-center mb-6 sticky top-0 bg-white py-2 z-10">
                {roundNames[parseInt(roundNum) as keyof typeof roundNames] || `Round ${roundNum}`}
              </h3>
              <div className="flex flex-col space-y-4">
                {roundMatches.map((match, index) => (
                  <EditableMatchBox 
                    key={`${match.position_1}-${match.position_2}-${index}`}
                    match={match}
                    onUpdate={handleMatchUpdate}
                    isAdmin={isAdmin}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // For client view, use the new basketball bracket visualization
  return (
    <BasketballBracket 
      matches={matches}
      onMatchClick={onMatchClick}
      isAdmin={isAdmin}
    />
  );
};

export default BracketTree;
