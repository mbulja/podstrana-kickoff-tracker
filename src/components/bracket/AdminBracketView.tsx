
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

  // Calculate spacing for each round to center matches
  const getMatchSpacing = (roundNum: number) => {
    // Base spacing increases as rounds progress toward final
    const spacingMap = {
      1: 'space-y-2',    // Round of 64 - tight spacing
      2: 'space-y-4',    // Round of 32 - small spacing
      3: 'space-y-8',    // Round of 16 - medium spacing
      4: 'space-y-16',   // Quarterfinals - large spacing
      5: 'space-y-32',   // Semifinals - very large spacing
      6: 'space-y-0'     // Final - no spacing needed (single match)
    };
    return spacingMap[roundNum as keyof typeof spacingMap] || 'space-y-4';
  };

  // Calculate top margin to center matches vertically relative to previous round
  const getRoundTopMargin = (roundNum: number) => {
    const marginMap = {
      1: 'mt-0',      // Round of 64 - no margin
      2: 'mt-8',      // Round of 32 - small offset
      3: 'mt-20',     // Round of 16 - medium offset
      4: 'mt-44',     // Quarterfinals - large offset
      5: 'mt-96',     // Semifinals - very large offset
      6: 'mt-[500px]' // Final - maximum offset to center
    };
    return marginMap[roundNum as keyof typeof marginMap] || 'mt-0';
  };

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
                
                {/* Matches in this round with proper spacing and centering */}
                <div className={`${getMatchSpacing(roundNum)} ${getRoundTopMargin(roundNum)}`}>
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
