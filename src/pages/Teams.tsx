
import React, { useState } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar } from 'lucide-react';

const Teams = () => {
  const [activeCategory, setActiveCategory] = useState('seniors');

  const categories = [
    { id: 'seniors', name: 'Seniors', icon: Trophy },
    { id: 'veterans', name: 'Veterans', icon: Users },
    { id: 'war-veterans', name: 'War Veterans', icon: Calendar }
  ];

  const teams = {
    seniors: [
      { id: 1, name: "Podstrana United", players: 16, goals: 12, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 2, name: "Coastal Warriors", players: 18, goals: 9, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 3, name: "Sea Eagles", players: 17, goals: 8, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 4, name: "Mountain Lions", players: 15, goals: 7, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 5, name: "Storm FC", players: 16, goals: 6, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 6, name: "Lightning", players: 19, goals: 11, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 7, name: "Thunder United", players: 16, goals: 10, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 8, name: "Waves FC", players: 17, goals: 5, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" }
    ],
    veterans: [
      { id: 9, name: "Veterans FC", players: 14, goals: 8, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 10, name: "Golden Age", players: 16, goals: 6, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 11, name: "Old School", players: 15, goals: 4, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 12, name: "Experience FC", players: 17, goals: 9, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 13, name: "Wisdom United", players: 14, goals: 5, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 14, name: "Senior Stars", players: 16, goals: 7, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 15, name: "Elite Veterans", players: 15, goals: 6, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 16, name: "Masters FC", players: 18, goals: 3, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" }
    ],
    'war-veterans': [
      { id: 17, name: "Heroes United", players: 12, goals: 6, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 18, name: "Legacy Team", players: 14, goals: 4, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 19, name: "Honor Guard", players: 13, goals: 3, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 20, name: "Brave Hearts", players: 15, goals: 5, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 21, name: "Courage FC", players: 14, goals: 7, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" },
      { id: 22, name: "Valor United", players: 12, goals: 2, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop" },
      { id: 23, name: "Freedom FC", players: 13, goals: 1, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=200&fit=crop" },
      { id: 24, name: "Pride United", players: 16, goals: 4, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&h=200&fit=crop" }
    ]
  };

  const TeamCard = ({ team }: { team: any }) => (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer transform hover:scale-105">
      <div className="relative">
        <img
          src={team.image}
          alt={team.name}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-blue-600 transition-colors duration-200">
          {team.name}
        </h3>
        
        <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{team.players} players</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="w-4 h-4" />
            <span>{team.goals} goals</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">{team.goals}</div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium">
            View Details
          </button>
        </div>
      </div>
    </div>
  );

  const currentTeams = teams[activeCategory as keyof typeof teams];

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
          {currentTeams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>

        {/* Category Stats */}
        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            {categories.find(c => c.id === activeCategory)?.name} Statistics
          </h2>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">{currentTeams.length}</div>
              <div className="text-gray-600">Teams</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {currentTeams.reduce((sum, team) => sum + team.players, 0)}
              </div>
              <div className="text-gray-600">Total Players</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600 mb-2">
                {currentTeams.reduce((sum, team) => sum + team.goals, 0)}
              </div>
              <div className="text-gray-600">Total Goals</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Teams;
