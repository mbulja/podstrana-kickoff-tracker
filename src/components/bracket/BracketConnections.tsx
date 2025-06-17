
import React from 'react';

interface BracketConnectionsProps {
  matchIndex: number;
  totalMatches: number;
  spacing: number;
  isLastRound: boolean;
  isRightSide?: boolean;
  roundNumber?: number;
}

const BracketConnections: React.FC<BracketConnectionsProps> = ({ 
  matchIndex, 
  totalMatches, 
  spacing, 
  isLastRound,
  isRightSide = false,
  roundNumber = 1
}) => {
  // Don't show lines for the last round (final)
  if (isLastRound) return null;

  // Convert 0-based index to 1-based for odd/even check
  const matchNumber = matchIndex + 1;
  const isOdd = matchNumber % 2 === 1;

  // Calculate horizontal line length based on round with custom lengths per round
  const getHorizontalLength = (round: number) => {
    switch (round) {
      case 1: // Round of 64
        return 25;
      case 2: // Round of 32
        return 28;
      case 3: // Round of 16
        return 20;
      case 4: // Quarterfinals
        return 18;
      case 5: // Semifinals
        return 16;
      default:
        return 20;
    }
  };

  const horizontalLength = getHorizontalLength(roundNumber);

  if (isRightSide) {
    // Right side: lines face LEFT
    return (
      <div className="absolute right-full top-1/2 transform -translate-y-1/2">
        {/* Horizontal line extending LEFT from match box */}
        <div 
          className="h-1 bg-blue-400 rounded-full"
          style={{ width: `${horizontalLength}px`, marginLeft: `-${horizontalLength}px` }}
        ></div>
        
        {/* Vertical connecting lines */}
        <div className="absolute top-0" style={{ right: `${horizontalLength - 7}px` }}>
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
  }

  // Left side: lines face RIGHT (existing logic)
  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Horizontal line extending RIGHT from match box */}
      <div 
        className="h-1 bg-blue-400 rounded-full"
        style={{ width: `${horizontalLength}px` }}
      ></div>
      
      {/* Vertical connecting lines */}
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
