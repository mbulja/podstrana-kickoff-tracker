
import React, { useState } from 'react';
import { Trophy, Users, Calendar, Clock, Target } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import MatchDetails from './MatchDetails';

const TournamentBracket = () => {
  const [activeCategory, setActiveCategory] = useState(1);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Fetch matches for the selected category
  const { data: matches = [], isLoading } = useQuery({
    queryKey: ['tournament-matches', activeCategory],
    queryFn: () => apiClient.get(api.public.getMatchesByTournament(2025, activeCategory)),
  });

  const handleMatchClick = (matchId: number) => {
    setSelectedMatchId(matchId);
    setIsMatchDetailsOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': 
      case 'uživo': 
        return 'bg-red-500 text-white animate-pulse';
      case 'finished': 
      case 'odigrano': 
        return 'bg-green-500 text-white';
      case 'scheduled': 
      case 'zakazana': 
        return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const MatchBox = ({ match }: { match: any }) => (
    <div 
      className="bg-white rounded-lg shadow-md p-4 min-w-48 cursor-pointer hover:shadow-lg transition-all duration-200 transform hover:scale-105"
      onClick={() => handleMatchClick(match.match_id)}
    >
      <div className="text-xs text-gray-500 mb-2 uppercase font-medium">{match.round_name}</div>
      <div className="space-y-2">
        <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
          <span className="text-sm font-medium">{match.home_team_name || match.teams?.[0] || 'Team A'}</span>
          <span className="text-sm font-bold">{match.home_score || 0}</span>
        </div>
        <div className="flex justify-between items-center p-2 bg-red-50 rounded">
          <span className="text-sm font-medium">{match.away_team_name || match.teams?.[1] || 'Team B'}</span>
          <span className="text-sm font-bold">{match.away_score || 0}</span>
        </div>
      </div>
      
      <div className="mt-3 flex justify-between items-center">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
          {match.status === 'uživo' ? 'LIVE' : match.status === 'odigrano' ? 'FINISHED' : 'SCHEDULED'}
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          {match.match_time || '00:00'}
        </div>
      </div>
      
      <div className="mt-2 text-xs text-gray-600">
        {new Date(match.match_date).toLocaleDateString()}
      </div>
    </div>
  );

  // Organize matches by rounds for bracket display
  const organizeMatchesByRounds = (matches: any[]) => {
    const rounds: { [key: string]: any[] } = {};
    matches.forEach(match => {
      const roundName = match.round_name || 'Group Stage';
      if (!rounds[roundName]) rounds[roundName] = [];
      rounds[roundName].push(match);
    });
    return rounds;
  };

  const rounds = organizeMatchesByRounds(matches);
  const roundNames = Object.keys(rounds);

  if (categoriesLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Category Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-gray-100 p-1 rounded-lg">
          {categories.map((category: any) => (
            <button
              key={category.category_id}
              onClick={() => setActiveCategory(category.category_id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                activeCategory === category.category_id
                  ? 'bg-white text-blue-600 shadow-md'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Trophy className="w-4 h-4" />
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tournament Bracket */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="text-lg text-gray-600">Loading tournament bracket...</div>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50 text-gray-400" />
          <p className="text-lg text-gray-600">No matches found for this category</p>
        </div>
      ) : (
        <div className="overflow-x-auto pb-6">
          <div className="flex justify-center items-start space-x-8 min-w-max">
            {roundNames.map((roundName, index) => (
              <div key={roundName} className="flex flex-col space-y-4">
                <h3 className="text-lg font-semibold text-center mb-4">{roundName}</h3>
                {rounds[roundName].map((match) => (
                  <MatchBox key={match.match_id} match={match} />
                ))}
                
                {/* Connecting lines between rounds */}
                {index < roundNames.length - 1 && (
                  <div className="flex flex-col items-center justify-center h-full">
                    {rounds[roundName].map((_, matchIndex) => (
                      <div key={matchIndex} className="w-8 h-px bg-gray-300 my-8"></div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Final Trophy */}
      {matches.length > 0 && (
        <div className="mt-8 text-center">
          <Trophy className="w-12 h-12 mx-auto text-yellow-500 mb-2" />
          <div className="text-lg font-semibold text-gray-600">
            {categories.find((c: any) => c.category_id === activeCategory)?.name} Champion
          </div>
        </div>
      )}

      {/* Match Details Modal */}
      <MatchDetails 
        matchId={selectedMatchId}
        isOpen={isMatchDetailsOpen}
        onClose={() => {
          setIsMatchDetailsOpen(false);
          setSelectedMatchId(null);
        }}
      />
    </div>
  );
};

export default TournamentBracket;
