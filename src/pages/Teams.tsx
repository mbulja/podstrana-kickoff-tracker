import React, { useState, useEffect, useCallback } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient, getTeamImageUrl } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';

const Teams = () => {
  // NEW VERSION - Optimized loading
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Set default category to "Seniori" when categories load
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      // Find "Seniori" category first, fallback to first category if not found
      const senioriCategory = categories.find((cat: any) => 
        cat.name.toLowerCase().includes('seniori') || cat.name.toLowerCase().includes('senior')
      );
      const defaultCategory = senioriCategory || categories[0];
      setActiveCategory(defaultCategory.category_id.toString());
    }
  }, [categories, activeCategory]);

  // NEW VERSION - Only fetch when we have a valid category
  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useQuery({
    queryKey: ['teams', activeCategory],
    queryFn: () => apiClient.get(api.public.getTeams(parseInt(activeCategory))),
    enabled: !!activeCategory && !categoriesLoading, // Only fetch when category is selected
    staleTime: 5 * 60 * 1000, // 5 minutes - teams don't change often
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });

  // Fetch actual player count for the category
  const { data: allPlayers = [] } = useQuery({
    queryKey: ['allPlayersForCategory', activeCategory],
    queryFn: async () => {
      if (!teams.length) return [];
      
      // Fetch players for all teams in this category
      const playerPromises = teams.map((team: any) => 
        apiClient.get(api.public.getPlayersByTeam(team.team_id))
      );
      
      const playerResults = await Promise.all(playerPromises);
      return playerResults.flat();
    },
    enabled: teams.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch players for selected team
  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['players', selectedTeam?.team_id],
    queryFn: () => selectedTeam ? apiClient.get(api.public.getPlayersByTeam(selectedTeam.team_id)) : [],
    enabled: !!selectedTeam,
    staleTime: 5 * 60 * 1000,
  });

  // Calculate team statistics
  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', selectedTeam?.team_id],
    queryFn: async () => {
      if (!selectedTeam || !players.length) return null;

      // Calculate average age from players
      const validPlayers = players.filter(p => p.birth_date && p.first_name !== 'Autogol');
      const averageAge = validPlayers.length > 0 
        ? Math.round(validPlayers.reduce((sum, player) => {
            const age = new Date().getFullYear() - new Date(player.birth_date).getFullYear();
            return sum + age;
          }, 0) / validPlayers.length)
        : null;

      return {
        average_age: averageAge,
        goals_scored: 0, // Placeholder - will need proper goals API
        goals_conceded: 0 // Placeholder - will need proper goals API
      };
    },
    enabled: !!selectedTeam && players.length > 0,
    staleTime: 5 * 60 * 1000,
  });

  // Helper function to get image URL - check for direct URLs first
  const getImageUrl = (imagePath: string): string => {
    if (!imagePath) return '';
    
    // If it's already a full URL (starts with http), use it directly
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Otherwise, use the old API function
    return getTeamImageUrl(imagePath);
  };

  // Image error handling
  const handleImageError = (teamId: string, imagePath: string) => {
    console.log(`Image failed to load for team ${teamId}, path: ${imagePath}`);
    setImageErrors(prev => ({ ...prev, [teamId]: true }));
    setImageLoading(prev => ({ ...prev, [teamId]: false }));
  };

  const handleImageLoad = (teamId: string, imagePath: string) => {
    console.log(`Image loaded successfully for team ${teamId}, path: ${imagePath}`);
    setImageLoading(prev => ({ ...prev, [teamId]: false }));
  };

  // Image loading initialization
  useEffect(() => {
    if (teams.length > 0) {
      const loadingState: Record<string, boolean> = {};
      teams.forEach((team: any) => {
        if (team.team_photo) {
          loadingState[team.team_id] = true;
        }
      });
      setImageLoading(loadingState);
    }
  }, [teams]);

  // Date formatting
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('hr-HR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Determine player counts for stats
  const getPlayerCountForCategory = (categoryId: string) => {
    return allPlayers.filter(player => 
      player.team_id && 
      teams.some((team: any) => team.team_id === player.team_id) &&
      player.first_name !== 'Autogol'
    ).length;
  };

  // Simplest possible back button function
  const goBackToTeams = () => {
    console.log('GOING BACK - CATEGORY:', activeCategory);
    setSelectedTeam(null);
  };

  // Team details view
  if (selectedTeam) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <Button 
                onClick={goBackToTeams}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Povratak na ekipe
              </Button>
              <div className="flex-1">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 leading-tight break-words">
                  {selectedTeam.team_name}
                </h2>
              </div>
            </div>

            {/* Team Photo and Basic Info */}
            <Card>
              <CardContent className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="w-full h-64 md:h-96 lg:h-[450px] bg-gray-50 rounded-lg relative overflow-hidden">
                      {imageLoading[selectedTeam.team_id] && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse">
                          <div className="text-center text-gray-500">
                            <Users className="w-12 h-12 mx-auto mb-2 animate-pulse" />
                            <p className="text-sm">Loading...</p>
                          </div>
                        </div>
                      )}
                      
                      {selectedTeam.team_photo && !imageErrors[selectedTeam.team_id] ? (
                        <img
                          src={getImageUrl(selectedTeam.team_photo)}
                          alt={selectedTeam.team_name}
                          className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${
                            imageLoading[selectedTeam.team_id] ? 'opacity-0' : 'opacity-100'
                          }`}
                          onError={() => handleImageError(selectedTeam.team_id, selectedTeam.team_photo)}
                          onLoad={() => handleImageLoad(selectedTeam.team_id, selectedTeam.team_photo)}
                          loading="eager"
                        />
                      ) : (
                        !imageLoading[selectedTeam.team_id] && (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center text-gray-500">
                              <Users className="w-12 h-12 mx-auto mb-2" />
                              <p>No team photo available</p>
                              {selectedTeam.team_photo && imageErrors[selectedTeam.team_id] && (
                                <div className="mt-2 text-xs text-red-500">
                                  <p>Failed to load photo</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 leading-tight break-words">
                      {selectedTeam.team_name}
                    </h3>
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      <span>Podstrana, Croatia</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Trophy className="w-4 h-4 flex-shrink-0" />
                      <span className="break-words">
                        Kategorija: {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Team Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Statistike ekipe</CardTitle>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="text-center py-8">Loading statistics...</div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-6 text-center">
                    <div>
                      <div className="text-3xl font-bold text-blue-600 mb-2">
                        {teamStats?.average_age || 'N/A'}
                      </div>
                      <div className="text-gray-600">Prosječna dob</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-green-600 mb-2">
                        {teamStats?.goals_scored || 0}
                      </div>
                      <div className="text-gray-600">Postignuti golovi</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-red-600 mb-2">
                        {teamStats?.goals_conceded || 0}
                      </div>
                      <div className="text-gray-600">Primljeni golovi</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Players List */}
            <Card>
              <CardHeader>
                <CardTitle>Igrači ekipe</CardTitle>
              </CardHeader>
              <CardContent>
                {playersLoading ? (
                  <div className="text-center py-8">Loading players...</div>
                ) : players.filter(player => player.first_name !== 'Autogol').length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {players.filter(player => player.first_name !== 'Autogol').map((player) => (
                      <div key={player.player_id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="font-medium">{player.first_name} {player.last_name}</div>
                        <div className="text-sm text-gray-600">
                          {formatDate(player.birth_date)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">No players found for this team</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center py-8">
            <div className="animate-pulse">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-xl text-gray-600">Loading categories...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (teamsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          {/* Category Tabs */}
          <div className="flex justify-center mb-8">
            <div className="flex gap-2 bg-white p-2 rounded-lg shadow-sm">
              {categories.map((category: any) => (
                <button
                  key={category.category_id}
                  onClick={() => setActiveCategory(category.category_id.toString())}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeCategory === category.category_id.toString()
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
          
          <div className="text-center py-8">
            <div className="animate-pulse">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p className="text-xl text-gray-600">Loading teams...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (teamsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center py-8">
            <p className="text-xl text-red-600">Error loading teams: {teamsError.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            Ekipe
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upoznajte se s našim ekipama i igračima koji sudjeluju u turniru.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex justify-center mb-8">
          <div className="flex gap-2 bg-white p-2 rounded-lg shadow-sm">
            {categories.map((category: any) => (
              <button
                key={category.category_id}
                onClick={() => setActiveCategory(category.category_id.toString())}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeCategory === category.category_id.toString()
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Category Stats */}
        <div className="mb-8">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {teams.length}
                </div>
                <div className="text-gray-600">Ekipa</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {getPlayerCountForCategory(activeCategory)}
                </div>
                <div className="text-gray-600">Igrača</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name || 'N/A'}
                </div>
                <div className="text-gray-600">Kategorija</div>
              </div>
            </div>
          </div>
        </div>

        {/* Teams Grid */}
        {teams.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white rounded-lg p-8 shadow-sm">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Teams Found</h3>
              <p className="text-gray-500">
                No teams are available for the selected category.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team: any) => (
              <Card 
                key={team.team_id} 
                className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                onClick={() => setSelectedTeam(team)}
              >
                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                  {imageLoading[team.team_id] && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse">
                      <div className="text-center text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-2 animate-pulse" />
                        <p className="text-sm">Loading...</p>
                      </div>
                    </div>
                  )}
                  
                  {team.team_photo && !imageErrors[team.team_id] ? (
                    <img
                      src={getImageUrl(team.team_photo)}
                      alt={team.team_name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        imageLoading[team.team_id] ? 'opacity-0' : 'opacity-100'
                      }`}
                      onError={() => handleImageError(team.team_id, team.team_photo)}
                      onLoad={() => handleImageLoad(team.team_id, team.team_photo)}
                      loading="lazy"
                    />
                  ) : (
                    !imageLoading[team.team_id] && (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center text-gray-500">
                          <Users className="w-12 h-12 mx-auto mb-2" />
                          <p>No photo</p>
                        </div>
                      </div>
                    )
                  )}
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">
                    {team.team_name}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-600 mb-4">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span>Podstrana, Croatia</span>
                  </div>
                  <Button className="w-full" variant="outline">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Teams;
