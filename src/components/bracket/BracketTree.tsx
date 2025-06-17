
import React from 'react';
import { Trophy, Users, Calendar } from 'lucide-react';
import { BracketMatch } from '@/types/bracket';

interface BracketTreeProps {
  matches: BracketMatch[];
  onMatchClick?: (match: BracketMatch) => void;
  isAdmin?: boolean;
}

const BracketTree: React.FC<BracketTreeProps> = ({ matches, onMatchClick, isAdmin = false }) => {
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

  const MatchBox = ({ match }: { match: BracketMatch }) => {
    const isEmpty = match.status === 'empty';
    
    if (isEmpty && !isAdmin) return null; // Hide empty matches for public view
    
    return (
      <div 
        className={`bg-white rounded-lg shadow-md p-3 min-w-48 mb-4 transition-all duration-200 ${
          !isEmpty && onMatchClick ? 'cursor-pointer hover:shadow-lg hover:scale-105' : ''
        } ${isEmpty ? 'opacity-50 border-2 border-dashed border-gray-300' : ''}`}
        onClick={() => !isEmpty && onMatchClick && onMatchClick(match)}
      >
        {isEmpty ? (
          <div className="text-center text-gray-400 py-4">
            {isAdmin ? (
              <>
                <Users className="w-6 h-6 mx-auto mb-2" />
                <p className="text-sm">Empty Position</p>
              </>
            ) : null}
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm font-medium truncate">{match.team_1_name || 'TBD'}</span>
                <span className="text-sm font-bold">{match.team_1_score || 0}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-sm font-medium truncate">{match.team_2_name || 'TBD'}</span>
                <span className="text-sm font-bold">{match.team_2_score || 0}</span>
              </div>
            </div>
            
            <div className="mt-2 flex justify-between items-center">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                match.status === 'finished' ? 'bg-green-500 text-white' :
                match.status === 'scheduled' ? 'bg-blue-500 text-white' : 
                'bg-gray-400 text-white'
              }`}>
                {match.status === 'finished' ? 'FINISHED' : 
                 match.status === 'scheduled' ? 'SCHEDULED' : 'TBD'}
              </span>
              {match.match_details && (
                <Calendar className="w-4 h-4 text-blue-500" />
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="overflow-x-auto pb-6">
      <div className="flex justify-start items-start space-x-8 min-w-max px-4">
        {Object.entries(rounds).map(([roundNum, roundMatches]) => (
          <div key={roundNum} className="flex flex-col">
            <h3 className="text-lg font-semibold text-center mb-6 sticky top-0 bg-white py-2 z-10">
              {roundNames[parseInt(roundNum) as keyof typeof roundNames] || `Round ${roundNum}`}
            </h3>
            <div className="flex flex-col space-y-4">
              {roundMatches.map((match, index) => (
                <MatchBox key={`${match.position_1}-${match.position_2}-${index}`} match={match} />
              ))}
            </div>
            
            {/* Connecting lines */}
            {parseInt(roundNum) < Object.keys(rounds).length && (
              <div className="absolute left-full top-1/2 w-8 h-px bg-gray-300 transform -translate-y-1/2 z-0" 
                   style={{ marginLeft: '12rem' }} />
            )}
          </div>
        ))}
      </div>
      
      {/* Championship Trophy */}
      <div className="mt-8 text-center">
        <Trophy className="w-12 h-12 mx-auto text-yellow-500 mb-2" />
        <div className="text-lg font-semibold text-gray-600">Champion</div>
      </div>
    </div>
  );
};

export default BracketTree;
