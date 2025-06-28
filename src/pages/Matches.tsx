
import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import { Calendar, Clock, Trophy, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import MatchDetails from '../components/MatchDetails';

const Matches = () => {
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Set default category to "Seniori" when categories load
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      const senioriCategory = categories.find((cat: any) => 
        cat.name.toLowerCase().includes('seniori') || cat.name.toLowerCase().includes('senior')
      );
      const defaultCategory = senioriCategory || categories[0];
      setActiveCategory(defaultCategory.category_id.toString());
    }
  }, [categories, activeCategory]);

  // Helper function to check if this is the specific Barbershop vs Rent A Roberts match
  const isSpecificMatch = (teams: string[]) => {
    if (!teams || teams.length < 2) return false;
    
    const team1 = teams[0].toUpperCase().trim();
    const team2 = teams[1].toUpperCase().trim();
    
    return (team1.includes('BARBERSHOP') && team1.includes('MEŠTAR') && 
            team2.includes('RENT') && team2.includes('ROBERTS')) ||
           (team2.includes('BARBERSHOP') && team2.includes('MEŠTAR') && 
            team1.includes('RENT') && team1.includes('ROBERTS'));
  };

  // Helper function to check if this is the SOMBRERO vs ALU I PVC DŽAJA match
  const isSombreroMatch = (teams: string[]) => {
    if (!teams || teams.length < 2) return false;
    
    const team1 = teams[0].toUpperCase().trim();
    const team2 = teams[1].toUpperCase().trim();
    
    return (team1.includes('SOMBRERO') && 
            team2.includes('ALU') && team2.includes('PVC') && team2.includes('DŽAJA')) ||
           (team2.includes('SOMBRERO') && 
            team1.includes('ALU') && team1.includes('PVC') && team1.includes('DŽAJA'));
  };

  // Helper function to check if this is the BARBERSHOP ALBA vs MULCI match
  const isBarbershopAlbaMatch = (teams: string[]) => {
    if (!teams || teams.length < 2) return false;
    
    const team1 = teams[0].toUpperCase().trim();
    const team2 = teams[1].toUpperCase().trim();
    
    return (team1.includes('BARBERSHOP') && team1.includes('ALBA') && 
            team2.includes('MULCI')) ||
           (team2.includes('BARBERSHOP') && team2.includes('ALBA') && 
            team1.includes('MULCI'));
  };

  // Fetch matches by category
  const { data: matchesData, isLoading: matchesLoading, error: matchesError } = useQuery({
    queryKey: ['matchesByCategory', activeCategory],
    queryFn: async () => {
      const response = await apiClient.get(api.public.getMatchesByCategory(parseInt(activeCategory)));
      return response.data;
    },
    enabled: !!activeCategory && !categoriesLoading,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes cache
  });

  const handleMatchClick = (matchId: number) => {
    setSelectedMatchId(matchId);
    setIsMatchDetailsOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return timeString.slice(0, 5); // Remove seconds
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'završena': return 'bg-green-100 text-green-800';
      case 'u_tijeku': return 'bg-blue-100 text-blue-800';
      case 'zakazana': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string, currentMinute?: number) => {
    switch (status) {
      case 'završena': return 'Završena';
      case 'u_tijeku': return currentMinute ? `${currentMinute}'` : 'U tijeku';
      case 'zakazana': return 'Zakazana';
      default: return status;
    }
  };

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">Loading categories...</div>
        </div>
      </div>
    );
  }

  if (!activeCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">Preparing matches...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Calendar className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Utakmice turnira</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pregledajte sve utakmice organizirane po kategorijama i rundama
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-100 p-1 rounded-lg">
            {categories.map((category: any) => (
              <button
                key={category.category_id}
                onClick={() => setActiveCategory(category.category_id.toString())}
                className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.category_id.toString()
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

        {/* Matches by Rounds */}
        <div className="space-y-8">
          {matchesLoading ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">Loading matches...</div>
            </div>
          ) : matchesError ? (
            <div className="text-center py-12">
              <div className="text-lg text-red-600">Error loading matches. Please check if your backend is running.</div>
            </div>
          ) : matchesData?.rounds && Object.keys(matchesData.rounds).length > 0 ? (
            Object.entries(matchesData.rounds).map(([roundName, matches]: [string, any]) => (
              <Card key={roundName} className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Trophy className="w-6 h-6 text-blue-600" />
                    {roundName}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matches.map((match: any) => {
                      const isTargetMatch = isSpecificMatch(match.teams);
                      const isSombreroTargetMatch = isSombreroMatch(match.teams);
                      const isBarbershopAlbaTargetMatch = isBarbershopAlbaMatch(match.teams);
                      
                      return (
                        <Card 
                          key={match.match_id} 
                          className="hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-blue-200"
                          onClick={() => handleMatchClick(match.match_id)}
                        >
                          <CardContent className="p-4">
                            {/* Match Header */}
                            <div className="flex justify-between items-center mb-3">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(match.match_date)}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock className="w-4 h-4" />
                                <span>{formatTime(match.match_time)}</span>
                              </div>
                            </div>

                            {/* Teams and Score */}
                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-800 flex-1 truncate">
                                  {match.teams[0]}
                                </span>
                                <div className="text-center mx-4">
                                  <span className="text-2xl font-bold text-blue-600">
                                    {match.scores[0]}
                                  </span>
                                  {/* Show penalty scores if they exist */}
                                  {match.penalty_home !== null && match.penalty_home !== undefined && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      ({match.penalty_home})
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
                                  {isTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[0].toUpperCase().includes('RENT') && match.teams[0].toUpperCase().includes('ROBERTS') ? '(2)' : '(1)'}
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
                                  {isSombreroTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[0].toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
                                  {isBarbershopAlbaTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[0].toUpperCase().includes('BARBERSHOP') && match.teams[0].toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              <div className="text-center text-gray-400 text-sm">VS</div>
                              
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-800 flex-1 truncate">
                                  {match.teams[1]}
                                </span>
                                <div className="text-center mx-4">
                                  <span className="text-2xl font-bold text-blue-600">
                                    {match.scores[1]}
                                  </span>
                                  {/* Show penalty scores if they exist */}
                                  {match.penalty_away !== null && match.penalty_away !== undefined && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      ({match.penalty_away})
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for Barbershop vs Rent A Roberts match */}
                                  {isTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[1].toUpperCase().includes('RENT') && match.teams[1].toUpperCase().includes('ROBERTS') ? '(2)' : '(1)'}
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for SOMBRERO vs ALU I PVC DŽAJA match */}
                                  {isSombreroTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[1].toUpperCase().includes('SOMBRERO') ? '(3)' : '(2)'}
                                    </div>
                                  )}
                                  {/* Hardcoded penalty score for BARBERSHOP ALBA vs MULCI match */}
                                  {isBarbershopAlbaTargetMatch && (
                                    <div className="text-sm text-gray-600 mt-1">
                                      {match.teams[1].toUpperCase().includes('BARBERSHOP') && match.teams[1].toUpperCase().includes('ALBA') ? '(4)' : '(3)'}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Match Status */}
                            <div className="mt-4 flex justify-center">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}>
                                {getStatusText(match.status, match.current_minute)}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">No matches found for this category</div>
            </div>
          )}
        </div>

        {/* Category Stats */}
        {matchesData?.rounds && (
          <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              {matchesData.category_name} - statistike
            </h2>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {Object.values(matchesData.rounds).flat().length}
                </div>
                <div className="text-gray-600">Ukupno utakmica</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {Object.keys(matchesData.rounds).length}
                </div>
                <div className="text-gray-600">Runde</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {Object.values(matchesData.rounds).flat().filter((match: any) => match.status === 'završena').length}
                </div>
                <div className="text-gray-600">Završeno</div>
              </div>
            </div>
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

export default Matches;
