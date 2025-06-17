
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
      {/* Horizontal line extending from match box */}
      <div 
        className="h-1 bg-blue-400 rounded-full"
        style={{ width: '40px' }}
      ></div>
      
      {/* Vertical connecting lines */}
      <div className="absolute left-10 top-0">
        {/* Vertical line going up */}
        {matchIndex % 2 === 0 && (
          <div 
            className="w-1 bg-blue-400 rounded-full"
            style={{ height: `${spacing / 2}px`, marginTop: `-${spacing / 2}px` }}
          ></div>
        )}
        
        {/* Vertical line going down */}
        {matchIndex % 2 === 1 && (
          <div 
            className="w-1 bg-blue-400 rounded-full"
            style={{ height: `${spacing / 2}px` }}
          ></div>
        )}
        
        {/* Connection point for pairs */}
        {matchIndex % 2 === 0 && matchIndex + 1 < totalMatches && (
          <div 
            className="w-1 bg-blue-400 rounded-full absolute"
            style={{ height: `${spacing}px`, marginTop: `-${spacing / 2}px` }}
          ></div>
        )}
      </div>
    </div>
  );
};

export default BracketConnections;
