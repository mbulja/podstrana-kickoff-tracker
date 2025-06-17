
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

  const matchBoxWidth = 200; // Width of each match box
  const connectionLineLength = 32; // Length of horizontal connecting lines

  return (
    <div className="absolute left-full top-1/2 transform -translate-y-1/2">
      {/* Main horizontal line going right from match box */}
      <div 
        className="h-0.5 bg-orange-400"
        style={{ width: `${connectionLineLength}px` }}
      ></div>
      
      {/* For pairs of matches, create the bracket connections */}
      {matchIndex % 2 === 0 && matchIndex + 1 < totalMatches && (
        <div 
          className="absolute top-0"
          style={{ left: `${connectionLineLength}px` }}
        >
          {/* Vertical line connecting this match to the one below */}
          <div 
            className="w-0.5 bg-orange-400 absolute"
            style={{ 
              height: `${spacing}px`,
              top: `${-spacing / 2}px`,
              left: '0px'
            }}
          ></div>
          
          {/* Horizontal line from vertical connector to next round */}
          <div 
            className="h-0.5 bg-orange-400 absolute"
            style={{ 
              width: `${connectionLineLength}px`,
              top: `${spacing / 4}px`,
              left: '0px'
            }}
          ></div>
        </div>
      )}
      
      {/* For odd-indexed matches (bottom of pair), connect to the vertical line */}
      {matchIndex % 2 === 1 && (
        <div 
          className="absolute top-0"
          style={{ left: `${connectionLineLength}px` }}
        >
          {/* Horizontal line to connect to the vertical line from the match above */}
          <div 
            className="h-0.5 bg-orange-400 absolute"
            style={{ 
              width: `${connectionLineLength}px`,
              top: `${-spacing / 4}px`,
              left: '0px'
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default BracketConnections;
