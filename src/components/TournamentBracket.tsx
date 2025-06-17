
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
      return bracketResponse.bracket_data;
    }
    
    // Fallback to generated structure if no saved bracket exists
    console.log('No saved bracket found, generating default structure');
    const matches = generateBracketStructure(64);
    return activateBracketMatches(matches, 32);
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
            64 Teams • Single Elimination
          </div>
        </div>
        
        <BracketTree 
          matches={bracketMatches}
          onMatchClick={handleMatchClick}
          isAdmin={false}
        />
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
