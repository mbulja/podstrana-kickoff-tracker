
import React, { useState } from 'react';
import { Trophy, Users, Calendar, Clock, Target } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import MatchDetails from './MatchDetails';
import BracketTree from './bracket/BracketTree';
import { generateBracketStructure, activateBracketMatches } from '@/utils/bracketGenerator';
import { BracketMatch } from '@/types/bracket';

const TournamentBracket = () => {
  const [activeCategory, setActiveCategory] = useState(1);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Fetch real bracket data from the API
  const { data: bracketResponse, isLoading: bracketLoading } = useQuery({
    queryKey: ['bracket', activeCategory],
    queryFn: () => apiClient.get(api.admin.getBracket(activeCategory)),
    enabled: !categoriesLoading
  });

  console.log('Raw bracket response from API:', bracketResponse);

  // Use real bracket data or generate default structure
  const getBracketMatches = (): BracketMatch[] => {
    // Check if we have saved bracket data
    if (bracketResponse?.bracket_data && Array.isArray(bracketResponse.bracket_data) && bracketResponse.bracket_data.length > 0) {
      console.log('Using saved bracket data:', bracketResponse.bracket_data);
      // Filter out empty matches for client view
      return bracketResponse.bracket_data.filter(match => 
        match.status !== 'empty' && (match.team_1_name || match.team_2_name)
      );
    }
    
    // Fallback: return empty array if no data
    console.log('No saved bracket found, showing empty bracket');
    return [];
  };

  const bracketMatches = getBracketMatches();
  console.log('Final bracket matches for display:', bracketMatches);
  
  const handleMatchClick = (match: any) => {
    if (match.match_id || match.linked_match_id) {
      setSelectedMatchId(match.match_id || match.linked_match_id);
      setIsMatchDetailsOpen(true);
    }
  };

  if (categoriesLoading || bracketLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">Loading bracket...</div>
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

      {/* Tournament Bracket Tree */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {categories.find((c: any) => c.category_id === activeCategory)?.name} Tournament Bracket
          </h2>
          <div className="text-sm text-gray-600">
            {bracketMatches.length > 0 ? `${bracketMatches.length} Matches` : 'No matches scheduled'}
          </div>
        </div>
        
        {bracketMatches.length > 0 ? (
          <BracketTree 
            matches={bracketMatches}
            onMatchClick={handleMatchClick}
            isAdmin={false}
          />
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold mb-2">No Tournament Bracket Yet</h3>
            <p>The tournament bracket will appear here once matches are scheduled.</p>
          </div>
        )}
      </div>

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
