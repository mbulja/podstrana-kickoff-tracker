
import React from 'react';
import Navigation from '../components/Navigation';
import { Target, Trophy, TrendingUp } from 'lucide-react';

const TopScorers = () => {
  const topScorers = [
    { rank: 1, name: "Marko Petrović", team: "Podstrana United", goals: 8, category: "Seniors" },
    { rank: 2, name: "Ivan Novak", team: "Lightning", goals: 7, category: "Seniors" },
    { rank: 3, name: "Ante Jurić", team: "Experience FC", goals: 6, category: "Veterans" },
    { rank: 4, name: "Josip Božić", team: "Heroes United", goals: 5, category: "War Veterans" },
    { rank: 5, name: "Dario Marić", team: "Thunder United", goals: 5, category: "Seniors" },
    { rank: 6, name: "Mijo Tomić", team: "Elite Veterans", goals: 4, category: "Veterans" },
    { rank: 7, name: "Stipe Radić", team: "Coastal Warriors", goals: 4, category: "Seniors" },
    { rank: 8, name: "Franjo Kralj", team: "Brave Hearts", goals: 3, category: "War Veterans" },
  ];

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-orange-600 text-white';
    return 'bg-blue-600 text-white';
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Seniors': return 'bg-blue-100 text-blue-800';
      case 'Veterans': return 'bg-green-100 text-green-800';
      case 'War Veterans': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Target className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Top Scorers</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Leading goal scorers across all tournament categories
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Top 3 Podium */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {topScorers.slice(0, 3).map((scorer, index) => (
              <div key={scorer.rank} className={`text-center ${index === 0 ? 'md:order-2' : index === 1 ? 'md:order-1' : 'md:order-3'}`}>
                <div className={`relative bg-white rounded-2xl shadow-lg p-6 transform ${index === 0 ? 'scale-110' : 'hover:scale-105'} transition-transform duration-200`}>
                  <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold ${getRankColor(scorer.rank)}`}>
                    {scorer.rank}
                  </div>
                  <div className="mt-6">
                    <Trophy className={`w-12 h-12 mx-auto mb-4 ${scorer.rank === 1 ? 'text-yellow-500' : scorer.rank === 2 ? 'text-gray-400' : 'text-orange-600'}`} />
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{scorer.name}</h3>
                    <p className="text-gray-600 mb-2">{scorer.team}</p>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium mb-3 ${getCategoryColor(scorer.category)}`}>
                      {scorer.category}
                    </span>
                    <div className="text-3xl font-bold text-blue-600">{scorer.goals}</div>
                    <div className="text-sm text-gray-500">goals</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full Leaderboard */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <TrendingUp className="w-6 h-6" />
                Complete Leaderboard
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Player</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Team</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-500 uppercase tracking-wider">Goals</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {topScorers.map((scorer) => (
                    <tr key={scorer.rank} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(scorer.rank)}`}>
                          {scorer.rank}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{scorer.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900 hover:text-blue-600 cursor-pointer">{scorer.team}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(scorer.category)}`}>
                          {scorer.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="text-2xl font-bold text-blue-600">{scorer.goals}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopScorers;
