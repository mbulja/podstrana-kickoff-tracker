
import React from 'react';

interface BracketConnectionsProps {
  matchIndex: number;
  totalMatches: number;
  spacing: number;
  isLastRound: boolean;
}

const BracketConnections: React.FC<BracketConnectionsProps> = ({ 
  matchIndex, 
  totalMatches, 
  spacing, 
  isLastRound 
}) => {
  // Don't show lines for the last round (final)
  if (isLastRound) return null;

  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Simple horizontal line extending from match box */}
      <div 
        className="h-1 bg-blue-400 rounded-full"
        style={{ width: '40px' }}
      ></div>
    </div>
  );
};

export default BracketConnections;
