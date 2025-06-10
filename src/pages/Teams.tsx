
import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';

const Teams = () => {
  const [activeCategory, setActiveCategory] = useState('1');
  const [selectedTeam, setSelectedTeam] = useState(null);

  const categories = [
    { id: '1', name: 'Seniors', icon: Trophy },
    { id: '2', name: 'Veterans', icon: Users },
    { id: '3', name: 'War Veterans', icon: Calendar }
  ];

  // Fetch teams for the active category
  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useQuery({
    queryKey: ['teams', activeCategory],
    queryFn: () => apiClient.get(api.public.getTeams(parseInt(activeCategory))),
  });

  // Fetch team statistics when a team is selected
  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getTeamStatistics(selectedTeam.team_id)),
    enabled: !!selectedTeam,
  });

  // Fetch players for selected team
  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['players', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(selectedTeam.team_id)),
    enabled: !!selectedTeam,
  });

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
            <img
              src={selectedTeam.team_photo || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop"}
              alt={selectedTeam.team_name}
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="space-y-4">
              <h3 className="text-2xl font-bold">{selectedTeam.team_name}</h3>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Podstrana, Croatia</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>Founded: {selectedTeam.year}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Trophy className="w-4 h-4" />
                <span>Category: {categories.find(c => c.id === activeCategory)?.name}</span>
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
            {categories.map((category) => {
              const IconComponent = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                    activeCategory === category.id
                      ? 'bg-white text-blue-600 shadow-md'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {category.name}
                </button>
              );
            })}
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
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{team.team_name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4" />
                          <span>Team #{team.team_id}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{team.year}</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline">
                      View Details
                    </Button>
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
            {categories.find(c => c.id === activeCategory)?.name} Statistics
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
