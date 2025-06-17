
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

  // Convert 0-based index to 1-based for odd/even check
  const matchNumber = matchIndex + 1;
  const isOdd = matchNumber % 2 === 1;

  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Horizontal line extending from match box */}
      <div 
        className="h-1 bg-blue-400 rounded-full"
        style={{ width: '30px' }}
      ></div>
      
      {/* Vertical connecting lines with progressive length */}
      <div className="absolute left-7 top-0">
        {/* For odd-numbered matches (1, 3, 5...) - line goes DOWN */}
        {isOdd && (
          <div 
            className="w-1 bg-blue-400 rounded-full"
            style={{ height: `${spacing / 2}px` }}
          ></div>
        )}
        
        {/* For even-numbered matches (2, 4, 6...) - line goes UP */}
        {!isOdd && (
          <div 
            className="w-1 bg-blue-400 rounded-full"
            style={{ height: `${spacing / 2}px`, marginTop: `-${spacing / 2}px` }}
          ></div>
        )}
      </div>
    </div>
  );
};

export default BracketConnections;
