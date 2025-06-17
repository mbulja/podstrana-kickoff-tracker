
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
  if (isLastRound) return null;

  const matchBoxHeight = 120; // Height of each match box
  const matchBoxHalfHeight = matchBoxHeight / 2;

  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Horizontal line going right from match box center */}
      <div className="w-16 h-0.5 bg-orange-400"></div>
      
      {/* For pairs of matches, add vertical connector */}
      {matchIndex % 2 === 0 && matchIndex + 1 < totalMatches && (
        <div className="absolute left-16 top-0">
          {/* Vertical line connecting this match to the one below */}
          <div 
            className="w-0.5 bg-orange-400"
            style={{ 
              height: `${spacing}px`,
              top: `${-spacing / 2}px`
            }}
          ></div>
          
          {/* Horizontal line from vertical connector to next round */}
          <div 
            className="w-16 h-0.5 bg-orange-400 absolute left-0"
            style={{ 
              top: `${-spacing / 4}px`
            }}
          ></div>
        </div>
      )}
      
      {/* For odd-indexed matches (bottom of pair), connect to the vertical line */}
      {matchIndex % 2 === 1 && (
        <div className="absolute left-16 top-0">
          {/* Horizontal line to connect to the vertical line from the match above */}
          <div 
            className="w-16 h-0.5 bg-orange-400"
            style={{ 
              top: `${spacing / 4}px`
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default BracketConnections;
