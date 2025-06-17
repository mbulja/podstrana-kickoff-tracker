
import React from 'react';
import { BracketMatch } from '@/types/bracket';

interface MatchBoxProps {
  match: BracketMatch;
  onMatchClick?: (match: BracketMatch) => void;
}

const MatchBox: React.FC<MatchBoxProps> = ({ match, onMatchClick }) => {
  const hasWinner = match.status === 'finished' && 
    ((match.team_1_score || 0) !== (match.team_2_score || 0));
  
  const team1Wins = (match.team_1_score || 0) > (match.team_2_score || 0);
  
  return (
    <div 
      className="bg-white border-2 border-gray-300 rounded-lg shadow-sm w-48 cursor-pointer hover:shadow-md transition-all duration-200 relative"
      onClick={() => onMatchClick && onMatchClick(match)}
    >
      {/* Team 1 */}
      <div className={`flex justify-between items-center px-3 py-2 border-b ${
        hasWinner && team1Wins ? 'bg-green-50 border-green-200 font-semibold' : 'bg-gray-50'
      }`}>
        <span className={`text-sm truncate flex-1 ${
          hasWinner && team1Wins ? 'text-green-800 font-semibold' : 'text-gray-800'
        }`}>
          {match.team_1_name || 'TBD'}
        </span>
        <span className={`text-sm font-bold ml-2 min-w-[24px] text-center ${
          hasWinner && team1Wins ? 'text-green-600' : 'text-gray-600'
        }`}>
          {match.team_1_score !== undefined ? match.team_1_score : '-'}
        </span>
      </div>
      
      {/* Team 2 */}
      <div className={`flex justify-between items-center px-3 py-2 rounded-b-lg ${
        hasWinner && !team1Wins ? 'bg-green-50 font-semibold' : 'bg-white'
      }`}>
        <span className={`text-sm truncate flex-1 ${
          hasWinner && !team1Wins ? 'text-green-800 font-semibold' : 'text-gray-800'
        }`}>
          {match.team_2_name || 'TBD'}
        </span>
        <span className={`text-sm font-bold ml-2 min-w-[24px] text-center ${
          hasWinner && !team1Wins ? 'text-green-600' : 'text-gray-600'
        }`}>
          {match.team_2_score !== undefined ? match.team_2_score : '-'}
        </span>
      </div>
    </div>
  );
};

export default MatchBox;
