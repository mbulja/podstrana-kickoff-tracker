import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';

const Teams = () => {
  // OLD VERSION - Keep as backup
  // const [activeCategory, setActiveCategory] = useState('1');
  
  // NEW VERSION - Optimized loading
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Fetch categories dynamically
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Set default category when categories load
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].category_id.toString());
    }
  }, [categories, activeCategory]);

  // OLD VERSION - Sequential loading
  // const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useQuery({
  //   queryKey: ['teams', activeCategory],
  //   queryFn: () => apiClient.get(api.public.getTeams(parseInt(activeCategory))),
  //   staleTime: 5 * 60 * 1000,
  //   gcTime: 10 * 60 * 1000,
  // });

  // NEW VERSION - Only fetch when we have a valid category
  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useQuery({
    queryKey: ['teams', activeCategory],
    queryFn: () => apiClient.get(api.public.getTeams(parseInt(activeCategory))),
    enabled: !!activeCategory && !categoriesLoading, // Only fetch when category is selected
    staleTime: 5 * 60 * 1000, // 5 minutes - teams don't change often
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

  // Helper function to get the correct image URL
  const getImageUrl = (teamPhoto: string) => {
    if (!teamPhoto) return null; // Return null instead of fallback
    
    console.log('Processing image path:', teamPhoto);
    
    // If it's already a full URL, use it as is
    if (teamPhoto.startsWith('http')) return teamPhoto;
    
    // If it starts with /public, we need to construct the backend URL
    if (teamPhoto.startsWith('/public')) {
      // Try multiple common backend ports
      const backendUrl = 'http://localhost:5000'; // You may need to change this to 3000, 3001, 8000, etc.
      const fullUrl = `${backendUrl}${teamPhoto}`;
      console.log('Constructed URL:', fullUrl);
      return fullUrl;
    }
    
    return teamPhoto;
  };

  const handleImageError = (teamId: string, originalPath: string) => {
    console.log('Image failed to load:', originalPath);
    console.log('Attempted URL:', getImageUrl(originalPath));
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
        <h2 className="text-3xl font-bold text-gray-800">{selectedTeam.team_name}</h2>
      </div>

      {/* Team Photo and Basic Info */}
      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              {selectedTeam.team_photo && !imageErrors[selectedTeam.team_id] ? (
                <div>
                  <img
                    src={getImageUrl(selectedTeam.team_photo)}
                    alt={selectedTeam.team_name}
                    className="w-full h-64 object-cover rounded-lg"
                    onError={() => handleImageError(selectedTeam.team_id, selectedTeam.team_photo)}
                    onLoad={() => {
                      console.log('Image loaded successfully:', selectedTeam.team_photo);
                      console.log('Final URL used:', getImageUrl(selectedTeam.team_photo));
                    }}
                  />
                  <div className="mt-2 text-xs text-gray-500 space-y-1">
                    <p>Original path: {selectedTeam.team_photo}</p>
                    <p>Final URL: {getImageUrl(selectedTeam.team_photo)}</p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-2" />
                    <p>No team photo available</p>
                    {selectedTeam.team_photo && (
                      <div className="mt-2 text-xs">
                        <p>Failed to load: {selectedTeam.team_photo}</p>
                        <p>Attempted URL: {getImageUrl(selectedTeam.team_photo)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <h3 className="text-2xl font-bold">{selectedTeam.team_name}</h3>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Podstrana, Croatia</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Trophy className="w-4 h-4" />
                <span>Category: {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Team Statistics</CardTitle>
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
                <div className="text-gray-600">Average Age</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {teamStats?.goals_scored || 0}
                </div>
                <div className="text-gray-600">Goals Scored</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {teamStats?.goals_conceded || 0}
                </div>
                <div className="text-gray-600">Goals Conceded</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Players List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Players</CardTitle>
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
                    Born: {new Date(player.birth_date).toLocaleDateString()}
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
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Registered Teams</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Browse all teams participating in the tournament across different categories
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
                <CardContent className="p-6">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{team.team_name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4" />
                          <span>Team #{team.team_id}</span>
                        </div>
                        {team.team_photo && (
                          <div className="text-xs">
                            Photo path: {team.team_photo}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {team.team_photo && !imageErrors[team.team_id] ? (
                        <img 
                          src={getImageUrl(team.team_photo)} 
                          alt={team.team_name}
                          className="w-16 h-16 object-cover rounded"
                          onError={() => handleImageError(team.team_id, team.team_photo)}
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                          <Users className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      <Button variant="outline">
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
            {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name} Statistics
          </h2>
          <div className="grid md:grid-cols-2 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{teams.length}</div>
              <div className="text-gray-600">Teams</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">{teams.length * 16}</div>
              <div className="text-gray-600">Estimated Players</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Teams;
