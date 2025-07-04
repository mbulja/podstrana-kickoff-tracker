import React, { useState, useEffect } from 'react';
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
      
      const playersArrays = await Promise.all(playerPromises);
      return playersArrays.flat();
    },
    enabled: !!activeCategory && teams.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });

  // Fetch team statistics when a team is selected with optimized caching
  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getTeamStatistics(selectedTeam.team_id)),
    enabled: !!selectedTeam,
    staleTime: 3 * 60 * 1000, // 3 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes cache
  });

  // Fetch players for selected team with optimized caching
  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['players', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(selectedTeam.team_id)),
    enabled: !!selectedTeam,
    staleTime: 5 * 60 * 1000, // 5 minutes - players don't change often
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });

  // Function to determine if we should use "Ekipa" or "Ekipe" based on the last digit
  const getTeamLabel = (count: number) => {
    const lastDigit = count % 10;
    if ([1, 5, 6, 7, 8, 9, 0].includes(lastDigit)) {
      return 'Ekipa';
    } else if ([2, 3, 4].includes(lastDigit)) {
      return 'Ekipe';
    }
    return 'Ekipa'; // fallback
  };

  // Function to determine if we should use "Igrač" or "Igrača" based on the last digit
  const getPlayerLabel = (count: number) => {
    const lastDigit = count % 10;
    if (lastDigit === 1) {
      return 'Igrač';
    } else {
      return 'Igrača';
    }
  };

  // Helper function to get the correct image URL - Updated to use new function
  const getImageUrl = (teamPhoto: string) => {
    return getTeamImageUrl(teamPhoto);
  };

  // Function to format date to dd.mm.yyyy
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const handleImageError = (teamId: string, originalPath: string) => {
    console.log('🖼️ Image failed to load for team:', teamId);
    console.log('📸 Original path:', originalPath);
    console.log('🔗 Attempted URL:', getImageUrl(originalPath));
    console.log('📱 User agent:', navigator.userAgent);
    setImageErrors(prev => ({ ...prev, [teamId]: true }));
  };

  const TeamDetails = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button 
          onClick={() => setSelectedTeam(null)}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Teams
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
              {selectedTeam.team_photo && !imageErrors[selectedTeam.team_id] ? (
                <img
                  src={getImageUrl(selectedTeam.team_photo)}
                  alt={selectedTeam.team_name}
                  className="w-full h-64 md:h-96 lg:h-[450px] object-cover rounded-lg"
                  onError={() => handleImageError(selectedTeam.team_id, selectedTeam.team_photo)}
                  onLoad={() => {
                    console.log('✅ Team image loaded successfully:', selectedTeam.team_photo);
                    console.log('🔗 Final URL used:', getImageUrl(selectedTeam.team_photo));
                  }}
                  loading="eager"
                />
              ) : (
                <div className="w-full h-64 md:h-96 lg:h-[450px] bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2" />
                    <p>No team photo available</p>
                    {selectedTeam.team_photo && imageErrors[selectedTeam.team_id] && (
                      <div className="mt-2 text-xs text-red-500">
                        <p>Failed to load: {selectedTeam.team_photo}</p>
                        <p>URL: {getImageUrl(selectedTeam.team_photo)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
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
          ) : players.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {players.map((player) => (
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
  );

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

  // NEW VERSION - Don't render content until we have categories and active category
  if (!activeCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">Preparing teams...</div>
        </div>
      </div>
    );
  }

  if (selectedTeam) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <TeamDetails />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Users className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Prijavljene ekipe</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pregledajte sve ekipe koje sudjeluju u turniru u različitim kategorijama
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

        {/* Teams List */}
        <div className="space-y-4">
          {teamsLoading ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">Loading teams...</div>
            </div>
          ) : teamsError ? (
            <div className="text-center py-12">
              <div className="text-lg text-red-600">Error loading teams. Please check if your backend is running.</div>
            </div>
          ) : teams.length > 0 ? (
            teams.map((team) => (
              <Card key={team.team_id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedTeam(team)}>
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2 leading-tight break-words">
                        {team.team_name}
                      </h3>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 flex-shrink-0">
                      {team.team_photo && !imageErrors[team.team_id] ? (
                        <div className="relative">
                          <img 
                            src={getImageUrl(team.team_photo)} 
                            alt={team.team_name}
                            className="w-16 h-16 object-cover rounded flex-shrink-0"
                            onError={() => {
                              console.log(`❌ Team image failed: ${team.team_name}`);
                              console.log(`📸 Original path: ${team.team_photo}`);
                              console.log(`🔗 Constructed URL: ${getImageUrl(team.team_photo)}`);
                              handleImageError(team.team_id, team.team_photo);
                            }}
                            onLoad={() => {
                              console.log(`✅ Team image loaded: ${team.team_name}`);
                              console.log(`🔗 URL: ${getImageUrl(team.team_photo)}`);
                            }}
                            loading="eager"
                          />
                          {/* Debug info - visible on mobile */}
                          <div className="absolute -bottom-8 left-0 text-xs bg-blue-100 p-1 rounded text-blue-800 max-w-32 truncate">
                            {team.team_photo}
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-16 h-16 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                          <Users className="w-8 h-8 text-gray-400" />
                          {team.team_photo && imageErrors[team.team_id] && (
                            <div className="absolute -bottom-8 left-0 text-xs bg-red-100 p-1 rounded text-red-800 max-w-32">
                              <div>FAILED</div>
                              <div className="truncate">{team.team_photo}</div>
                              <div className="truncate text-[10px]">{getImageUrl(team.team_photo)}</div>
                            </div>
                          )}
                        </div>
                      )}
                      <Button variant="outline" className="flex-shrink-0">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">No teams found for this category</div>
            </div>
          )}
        </div>

        {/* Category Stats */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name} - statistike
          </h2>
          <div className="grid md:grid-cols-2 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{teams.length}</div>
              <div className="text-gray-600">{getTeamLabel(teams.length)}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">{allPlayers.length}</div>
              <div className="text-gray-600">{getPlayerLabel(allPlayers.length)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Teams;
