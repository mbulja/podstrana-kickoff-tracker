
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import EditableMatchBox from './EditableMatchBox';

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

  // Sort rounds
  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="w-full bg-white rounded-lg">
      {/* Mobile-first responsive layout */}
      <div className="overflow-x-auto">
        <div className="min-w-max p-4">
          <div className="flex gap-6">
            {sortedRounds.map((roundNum) => (
              <div key={roundNum} className="flex flex-col min-w-[200px]">
                {/* Round Header */}
                <div className="bg-blue-600 text-white rounded-t-lg px-4 py-3 mb-4">
                  <h3 className="text-lg font-bold text-center">
                    {roundNames[roundNum as keyof typeof roundNames] || `Round ${roundNum}`}
                  </h3>
                  <p className="text-blue-100 text-sm text-center">
                    {rounds[roundNum].length} matches
                  </p>
                </div>
                
                {/* Matches in this round */}
                <div className="space-y-4">
                  {rounds[roundNum].map((match, index) => (
                    <div key={`${match.position_1}-${match.position_2}-${index}`} className="relative">
                      <EditableMatchBox 
                        match={match}
                        onUpdate={handleMatchUpdate}
                        isAdmin={true}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Mobile scroll hint */}
      <div className="block lg:hidden mt-4 text-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg mx-4">
        <p>← Scroll left and right to view all tournament rounds →</p>
      </div>
    </div>
  );
};

export default AdminBracketView;
