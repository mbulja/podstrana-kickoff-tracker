
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Teams = () => {
  const [activeCategory, setActiveCategory] = useState('1');
  const [selectedTeam, setSelectedTeam] = useState(null);

  const categories = [
    { id: '1', name: 'Seniors', icon: Trophy },
    { id: '2', name: 'Veterans', icon: Users },
    { id: '3', name: 'War Veterans', icon: Calendar }
  ];

  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ['teams', activeCategory],
    queryFn: () => apiClient.get(api.public.getTeams(parseInt(activeCategory)))
  });

  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', selectedTeam?.team_id],
    queryFn: () => selectedTeam ? apiClient.get(api.public.getTeamStatistics(selectedTeam.team_id)) : null,
    enabled: !!selectedTeam
  });

  const { data: teamPlayers, isLoading: playersLoading } = useQuery({
    queryKey: ['teamPlayers', selectedTeam?.team_id],
    queryFn: () => selectedTeam ? apiClient.get(api.public.getPlayersByTeam(selectedTeam.team_id)) : null,
    enabled: !!selectedTeam
  });

  const { data: playedMatches } = useQuery({
    queryKey: ['playedMatches', selectedTeam?.team_id],
    queryFn: () => selectedTeam ? apiClient.get(api.public.getPlayedMatchesForTeam(selectedTeam.team_id)) : null,
    enabled: !!selectedTeam
  });

  const { data: nextMatch } = useQuery({
    queryKey: ['nextMatch', selectedTeam?.team_id],
    queryFn: () => selectedTeam ? apiClient.get(api.public.getNextMatchForTeam(selectedTeam.team_id)) : null,
    enabled: !!selectedTeam
  });

  const TeamCard = ({ team }) => (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer transform hover:scale-105">
      <div className="relative">
        <img
          src={team.team_photo || "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop"}
          alt={team.team_name}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors duration-200">
          {team.team_name}
        </h3>
        
        <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>Team {team.category_id}</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="w-4 h-4" />
            <span>{team.year}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">#{team.team_id}</div>
          <Button 
            onClick={() => setSelectedTeam(team)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            View Details
          </Button>
        </div>
      </div>
    </div>
  );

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

      {/* Team Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Team Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div>Loading statistics...</div>
          ) : teamStats ? (
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {teamStats.average_age ? Math.round(teamStats.average_age) : 'N/A'}
                </div>
                <div className="text-gray-600">Average Age</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {teamStats.goals_scored || 0}
                </div>
                <div className="text-gray-600">Goals Scored</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {teamStats.goals_conceded || 0}
                </div>
                <div className="text-gray-600">Goals Conceded</div>
              </div>
            </div>
          ) : (
            <div>No statistics available</div>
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
            <div>Loading players...</div>
          ) : teamPlayers && teamPlayers.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamPlayers.map((player) => (
                <div key={player.player_id} className="p-4 border rounded-lg">
                  <div className="font-medium">{player.first_name} {player.last_name}</div>
                  <div className="text-sm text-gray-600">
                    Born: {new Date(player.birth_date).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500">No players found for this team</div>
          )}
        </CardContent>
      </Card>

      {/* Next Match */}
      {nextMatch && (
        <Card>
          <CardHeader>
            <CardTitle>Next Match</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div>
                <div className="font-medium">{nextMatch.teams?.join(' vs ') || 'TBD'}</div>
                <div className="text-sm text-gray-600">
                  {new Date(nextMatch.match_date).toLocaleDateString()} at {nextMatch.match_time}
                </div>
                <div className="text-sm text-gray-600">{nextMatch.round_name}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Matches */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Matches</CardTitle>
        </CardHeader>
        <CardContent>
          {playedMatches && playedMatches.length > 0 ? (
            <div className="space-y-2">
              {playedMatches.slice(0, 5).map((match) => (
                <div key={match.match_id} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <div className="font-medium">{match.round_name}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(match.match_date).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{match.score || 0}</div>
                    <div className={`text-sm ${
                      match.result_status === 'win' ? 'text-green-600' : 
                      match.result_status === 'loss' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {match.result_status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500">No played matches found</div>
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

        {/* Teams Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teamsLoading ? (
            <div className="col-span-full text-center">Loading teams...</div>
          ) : teams && teams.length > 0 ? (
            teams.map((team) => (
              <TeamCard key={team.team_id} team={team} />
            ))
          ) : (
            <div className="col-span-full text-center text-gray-500">
              No teams found for this category
            </div>
          )}
        </div>

        {/* Category Stats */}
        {teams && teams.length > 0 && (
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
        )}
      </div>
    </div>
  );
};

export default Teams;
