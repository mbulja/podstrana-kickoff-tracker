
import React from 'react';
import { BracketMatch } from '@/types/bracket';
import AdminBracketView from './AdminBracketView';
import TournamentTree from './TournamentTree';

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
  // For admin view, use the simplified layout without connection lines
  if (isAdmin) {
    return (
      <AdminBracketView 
        matches={matches}
        onMatchUpdate={onMatchUpdate}
      />
    );
  }

  // For client view, use the tournament tree visualization with connecting lines
  return (
    <TournamentTree 
      matches={matches}
      onMatchClick={onMatchClick}
    />
  );
};

export default BracketTree;
