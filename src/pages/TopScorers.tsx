import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import { Target, Trophy, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';

const TopScorers = () => {
  const [activeCategory, setActiveCategory] = useState<string>('');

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

  // Only fetch when we have a valid category
  const { data: topScorers = [], isLoading, error } = useQuery({
    queryKey: ['topScorers', activeCategory],
    queryFn: () => apiClient.get(api.public.getTopScorersByCategory(parseInt(activeCategory))),
    enabled: !!activeCategory && !categoriesLoading, // Only fetch when category is selected
    staleTime: 2 * 60 * 1000, // 2 minutes - scores don't change often
    gcTime: 5 * 60 * 1000, // 5 minutes cache
  });

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-orange-600 text-white';
    return 'bg-blue-600 text-white';
  };

  const getCategoryColor = (categoryId: number) => {
    switch (categoryId) {
      case 1: return 'bg-blue-100 text-blue-800';
      case 2: return 'bg-green-100 text-green-800';
      case 3: return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Add rank to scorers data and handle the goals field
  let scorersWithRank = topScorers.map((scorer, index) => ({
    ...scorer,
    rank: index + 1,
    total_goals: parseInt(scorer.goals) || parseInt(scorer.goals_scored) || 0,
    team_name: scorer.team_name || 'Tim TBD'
  }));

  // Hardcode Nerlović as first scorer for veterans category (category_id 2)
  if (activeCategory === '2') { // Veterans category
    const nerlovicData = {
      player_id: 'nerlovic_hardcoded',
      first_name: 'Marin',
      last_name: 'Nerlović',
      team_name: 'PODSTRANA',
      goals_scored: 2,
      rank: 1,
      total_goals: 2
    };
    
    // Remove any existing Nerlović from the list and add hardcoded one at the top
    scorersWithRank = scorersWithRank.filter(scorer => 
      !scorer.last_name?.toLowerCase().includes('nerlović') && 
      !scorer.first_name?.toLowerCase().includes('nerlović')
    );
    
    // Adjust ranks of other scorers and add Nerlović at the top
    scorersWithRank = [
      nerlovicData,
      ...scorersWithRank.map((scorer, index) => ({
        ...scorer,
        rank: index + 2
      }))
    ];
  }

  console.log('Top scorers data:', topScorers);
  console.log('Active category:', activeCategory);
  console.log('API URL being called:', api.public.getTopScorersByCategory(parseInt(activeCategory)));
  console.log('Processed scorers with rank:', scorersWithRank);

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">Učitavam kategorije...</div>
        </div>
      </div>
    );
  }

  // Don't render content until we have categories and active category
  if (!activeCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
        <Navigation />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">Pripravljam najbolje strijelce...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <Navigation />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Target className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Najbolji Strijelci</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Vodeći postignuti golovi po kategorijama turnira
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex justify-center mb-12">
          <div className="bg-gray-100 p-1 rounded-lg">
            {categories.map((category: any) => (
              <button
                key={category.category_id}
                onClick={() => setActiveCategory(category.category_id.toString())}
                className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                  activeCategory === category.category_id.toString()
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">Učitavam najbolje strijelce...</div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-lg text-red-600">Greška pri učitavanju najboljih strijelaca. Molimo provjerite je li vaš backend pokrenut.</div>
              <div className="text-sm text-gray-500 mt-2">Greška: {error?.message}</div>
            </div>
          ) : scorersWithRank.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-600">Nema pronađenih strijelaca za {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name}</div>
            </div>
          ) : (
            <>
              {/* Top 3 Podium for current category */}
              {scorersWithRank.length >= 3 && (
                <div className="mb-12">
                  <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">
                    Prva 3 - {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name}
                  </h2>
                  <div className="grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    {scorersWithRank.slice(0, 3).map((scorer, index) => (
                      <div key={scorer.player_id} className={`text-center ${index === 0 ? 'md:order-2' : index === 1 ? 'md:order-1' : 'md:order-3'}`}>
                        <div className={`relative bg-white rounded-xl shadow-md p-3 md:p-6 transform ${index === 0 ? 'md:scale-105' : 'hover:scale-105'} transition-transform duration-200`}>
                          <div className={`absolute -top-2 md:-top-3 left-1/2 transform -translate-x-1/2 w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm md:text-lg font-bold ${getRankColor(scorer.rank)}`}>
                            {scorer.rank}
                          </div>
                          <div className="mt-3 md:mt-6">
                            <Trophy className={`w-6 h-6 md:w-10 md:h-10 mx-auto mb-2 md:mb-4 ${scorer.rank === 1 ? 'text-yellow-500' : scorer.rank === 2 ? 'text-gray-400' : 'text-orange-600'}`} />
                            <h3 className="text-base md:text-xl font-bold text-gray-800 mb-1 md:mb-2">{scorer.first_name} {scorer.last_name}</h3>
                            <p className="text-gray-600 mb-2 md:mb-3 text-sm md:text-base">{scorer.team_name || 'Tim TBD'}</p>
                            <span className={`inline-block px-2 py-1 rounded-full text-xs md:text-sm font-medium mb-2 md:mb-3 ${getCategoryColor(parseInt(activeCategory))}`}>
                              {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name}
                            </span>
                            <div className="text-xl md:text-3xl font-bold text-blue-600">{scorer.total_goals}</div>
                            <div className="text-xs md:text-sm text-gray-500">Golovi</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Complete Leaderboard for current category */}
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-blue-600 text-white p-6">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <TrendingUp className="w-6 h-6" />
                    {categories.find((c: any) => c.category_id.toString() === activeCategory)?.name} Ljestvica
                  </h2>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Pozicija</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Igrač</th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Tim</th>
                        <th className="px-6 py-4 text-center text-sm font-medium text-gray-500 uppercase tracking-wider">Golovi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {scorersWithRank.map((scorer) => (
                        <tr key={scorer.player_id} className="hover:bg-gray-50 transition-colors duration-150">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankColor(scorer.rank)}`}>
                              {scorer.rank}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="font-medium text-gray-900">{scorer.first_name} {scorer.last_name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-gray-900 cursor-pointer">{scorer.team_name || 'Tim TBD'}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <div className="text-2xl font-bold text-blue-600">{scorer.total_goals}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopScorers;
