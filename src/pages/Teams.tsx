
import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft, MapPin } from 'lucide-react';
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

  // Mock data for teams
  const mockTeams = {
    '1': [
      { team_id: 1, team_name: 'FC Podstrana', category_id: 1, year: 2025, team_photo: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop" },
      { team_id: 2, team_name: 'Split United', category_id: 1, year: 2025, team_photo: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=300&fit=crop" },
      { team_id: 3, team_name: 'Dalmatia FC', category_id: 1, year: 2025, team_photo: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop" },
      { team_id: 4, team_name: 'Adriatic Stars', category_id: 1, year: 2025, team_photo: "https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=400&h=300&fit=crop" }
    ],
    '2': [
      { team_id: 5, team_name: 'Veterans Podstrana', category_id: 2, year: 2025, team_photo: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop" },
      { team_id: 6, team_name: 'Old Guard Split', category_id: 2, year: 2025, team_photo: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=300&fit=crop" },
      { team_id: 7, team_name: 'Legends United', category_id: 2, year: 2025, team_photo: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop" }
    ],
    '3': [
      { team_id: 8, team_name: 'War Veterans FC', category_id: 3, year: 2025, team_photo: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=300&fit=crop" },
      { team_id: 9, team_name: 'Heroes United', category_id: 3, year: 2025, team_photo: "https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=400&h=300&fit=crop" }
    ]
  };

  // Mock data for team stats and players
  const mockTeamStats = {
    average_age: Math.floor(Math.random() * 10) + 25,
    goals_scored: Math.floor(Math.random() * 20) + 5,
    goals_conceded: Math.floor(Math.random() * 15) + 2
  };

  const mockPlayers = [
    { player_id: 1, first_name: 'Marko', last_name: 'Petrović', birth_date: '1995-03-15' },
    { player_id: 2, first_name: 'Ivan', last_name: 'Kovač', birth_date: '1992-07-22' },
    { player_id: 3, first_name: 'Ante', last_name: 'Jurić', birth_date: '1994-11-08' },
    { player_id: 4, first_name: 'Tomislav', last_name: 'Matić', birth_date: '1993-05-30' }
  ];

  const teams = mockTeams[activeCategory] || [];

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
              src={selectedTeam.team_photo}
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
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {mockTeamStats.average_age}
              </div>
              <div className="text-gray-600">Average Age</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {mockTeamStats.goals_scored}
              </div>
              <div className="text-gray-600">Goals Scored</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600 mb-2">
                {mockTeamStats.goals_conceded}
              </div>
              <div className="text-gray-600">Goals Conceded</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Players List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Players</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockPlayers.map((player) => (
              <div key={player.player_id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div className="font-medium">{player.first_name} {player.last_name}</div>
                <div className="text-sm text-gray-600">
                  Born: {new Date(player.birth_date).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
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
          {teams.map((team) => (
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
          ))}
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
