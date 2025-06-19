
import React, { useState } from 'react';
import { Trophy, Users, Calendar, Clock, Target, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import MatchDetails from './MatchDetails';
import BracketTree from './bracket/BracketTree';
import { generateBracketStructure, activateBracketMatches, getTeamCountByCategory } from '@/utils/bracketGenerator';
import { BracketMatch } from '@/types/bracket';

const TournamentBracket = () => {
  const [activeCategory, setActiveCategory] = useState(1);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Try both public and admin APIs to get bracket data
  const { data: publicBracketResponse, error: publicError } = useQuery({
    queryKey: ['public-bracket', activeCategory],
    queryFn: () => apiClient.get(api.public.getBracket(activeCategory)),
    enabled: !categoriesLoading,
    retry: false,
    staleTime: 0,
    refetchInterval: 5000,
  });

  const { data: adminBracketResponse, error: adminError } = useQuery({
    queryKey: ['admin-bracket', activeCategory],
    queryFn: () => apiClient.get(api.admin.getBracket(activeCategory)),
    enabled: !categoriesLoading && !!publicError,
    retry: false,
    staleTime: 0,
    refetchInterval: 5000,
  });

  console.log('Public bracket response:', publicBracketResponse);
  console.log('Admin bracket response:', adminBracketResponse);
  console.log('Public error:', publicError);
  console.log('Admin error:', adminError);

  // Check if we have a backend database connection error
  const hasBackendError = publicError && adminError && 
    (publicError.message?.includes('500') || adminError.message?.includes('500'));

  // Use real bracket data or generate appropriate bracket structure
  const getBracketMatches = (): BracketMatch[] => {
    // Try public API first, then admin API, then generate
    const bracketResponse = publicBracketResponse || adminBracketResponse;
    
    // Check if we have saved bracket data
    if (bracketResponse?.bracket_data && Array.isArray(bracketResponse.bracket_data) && bracketResponse.bracket_data.length > 0) {
      console.log('Using saved bracket data:', bracketResponse.bracket_data);
      return bracketResponse.bracket_data;
    }
    
    // Generate appropriate bracket structure based on category
    const currentCategory = categories.find(c => c.category_id === activeCategory);
    if (currentCategory) {
      const categoryName = currentCategory.name || '';
      const teamCount = getTeamCountByCategory(categoryName);
      
      console.log(`Generating client bracket for category: ${categoryName} with ${teamCount} teams`);
      
      const newBracket = generateBracketStructure(teamCount, categoryName);
      const activatedBracket = activateBracketMatches(newBracket, teamCount);
      return activatedBracket;
    }
    
    // Fallback: return empty array if no category found
    console.log('No category found, showing empty bracket');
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

  const currentCategory = categories.find((c: any) => c.category_id === activeCategory);

  if (categoriesLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Loading tournament bracket...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Backend Error Notice */}
      {hasBackendError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle className="w-5 h-5" />
            <div>
              <h3 className="font-semibold">Backend Database Connection Issue</h3>
              <p className="text-sm mt-1">
                The server is experiencing a database connection error. 
                Please contact the administrator to fix the "pool is not defined" error in the backend.
                Showing generated bracket structure for now.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Category Selection Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl shadow-lg mb-8 p-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Tournament Bracket</h1>
          <p className="text-blue-100">Select a category to view the tournament bracket</p>
        </div>
        
        {/* Category Tabs */}
        <div className="flex justify-center">
          <div className="bg-white/10 p-1 rounded-lg backdrop-blur-sm">
            {categories.map((category: any) => (
              <button
                key={category.category_id}
                onClick={() => setActiveCategory(category.category_id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.category_id
                    ? 'bg-white text-blue-700 shadow-lg'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                <Trophy className="w-4 h-4" />
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tournament Bracket Content */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Bracket Header */}
        <div className="bg-gray-50 px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {currentCategory?.name} Tournament
              </h2>
              <p className="text-gray-600 mt-1">
                {bracketMatches.length > 0 ? `${bracketMatches.length} matches in bracket` : 'Tournament bracket structure'}
              </p>
              {hasBackendError && (
                <p className="text-sm text-red-600 mt-1">
                  ⚠️ Using generated bracket - Backend database error (check server logs)
                </p>
              )}
              {!hasBackendError && (publicError || adminError) && (
                <p className="text-sm text-amber-600 mt-1">
                  Using generated bracket structure (server bracket unavailable)
                </p>
              )}
              {!hasBackendError && (publicBracketResponse?.bracket_data || adminBracketResponse?.bracket_data) && (
                <p className="text-sm text-green-600 mt-1">
                  Live bracket data from server • Updates every 5 seconds
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* Bracket Tree */}
        <div className="p-6">
          {bracketMatches.length > 0 ? (
            <BracketTree 
              matches={bracketMatches}
              onMatchClick={handleMatchClick}
              isAdmin={false}
            />
          ) : (
            <div className="text-center py-16 text-gray-500">
              <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-gray-700">No Tournament Bracket Yet</h3>
              <p className="text-gray-500 max-w-md mx-auto">
                The tournament bracket for <strong>{currentCategory?.name}</strong> will appear here once the administrator creates and saves the bracket structure.
              </p>
            </div>
          )}
        </div>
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
