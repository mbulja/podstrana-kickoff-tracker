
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

  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Horizontal line going right */}
      <div className="w-8 h-0.5 bg-orange-400"></div>
      
      {/* For pairs of matches, add vertical connector */}
      {matchIndex % 2 === 0 && matchIndex + 1 < totalMatches && (
        <div className="absolute left-8 top-0">
          {/* Vertical line connecting this match to the one below */}
          <div 
            className="w-0.5 bg-orange-400"
            style={{ 
              height: `${spacing + 120}px`,
              marginTop: '0px'
            }}
          ></div>
          
          {/* Horizontal line from vertical connector to next round */}
          <div 
            className="w-8 h-0.5 bg-orange-400 absolute left-0"
            style={{ 
              top: `${(spacing + 120) / 2}px`
            }}
          ></div>
        </div>
      )}
      
      {/* For odd-indexed matches (bottom of pair), just horizontal line */}
      {matchIndex % 2 === 1 && (
        <div className="absolute left-8 top-0">
          <div className="w-8 h-0.5 bg-orange-400"></div>
        </div>
      )}
    </div>
  );
};

export default BracketConnections;
