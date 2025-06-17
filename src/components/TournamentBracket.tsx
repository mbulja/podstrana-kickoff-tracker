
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

  // For now, generate mock bracket data (you'll replace this with real API call)
  const mockBracketData = (): BracketMatch[] => {
    const matches = generateBracketStructure(64);
    // Add some sample data
    return activateBracketMatches(matches, 51).map((match, index) => {
      if (match.round === 1 && match.status === 'scheduled' && index < 6) {
        const isFinished = Math.random() > 0.5;
        return {
          ...match,
          team_1_name: `Team ${index * 2 + 1}`,
          team_2_name: `Team ${index * 2 + 2}`,
          team_1_score: Math.floor(Math.random() * 4),
          team_2_score: Math.floor(Math.random() * 4),
          status: isFinished ? 'finished' as const : 'scheduled' as const
        };
      }
      return match;
    });
  };

  const bracketMatches = mockBracketData();
  
  const handleMatchClick = (match: any) => {
    if (match.match_id) {
      setSelectedMatchId(match.match_id);
      setIsMatchDetailsOpen(true);
    }
  };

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

      {/* Tournament Bracket Tree */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            {categories.find((c: any) => c.category_id === activeCategory)?.name} Tournament Bracket
          </h2>
          <div className="text-sm text-gray-600">
            51 Teams • Single Elimination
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
