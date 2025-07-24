import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Trophy, 
  Users, 
  Target, 
  Calendar,
  AlertTriangle,
  TrendingUp,
  Award,
  Clock
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';

const AdminStatistics = () => {
  // Dohvaćamo sve kategorije
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      console.log('📊 Admin fetching categories...');
      const result = await apiClient.get(api.public.getCategories());
      console.log('📊 Admin categories result:', result);
      return result;
    }
  });

  // Dohvaćamo sve timove
  const { data: allTeams, isLoading: teamsLoading } = useQuery({
    queryKey: ['all-teams'],
    queryFn: async () => {
      console.log('📊 Admin fetching all teams...');
      const result = await apiClient.get(api.public.getTeams());
      console.log('📊 Admin all teams result:', result);
      return result;
    }
  });

  // Za svaku kategoriju dohvaćamo utakmice s detaljima
  const categoryMatches = useQuery({
    queryKey: ['admin-category-matches', categories],
    queryFn: async () => {
      if (!categories?.length) return [];
      
      console.log('📊 Admin fetching matches for all categories...');
      const promises = categories.map(async (category: any) => {
        // Dohvaćamo utakmice po kategoriji
        const matches = await apiClient.get(api.public.getMatchesByCategory(category.category_id));
        console.log(`📊 Category ${category.name} matches:`, matches);
        
        // Za odigrane utakmice dohvaćamo detalje s golovima i kartonima
        const detailedPromises = matches
          .filter((match: any) => match.status === 'odigrano')
          .map(async (match: any) => {
            try {
              const details = await apiClient.get(api.public.getMatchFullDetails(match.match_id));
              console.log(`📊 Match ${match.match_id} details:`, details);
              return details;
            } catch (error) {
              console.error(`📊 Error fetching details for match ${match.match_id}:`, error);
              return null;
            }
          });
        
        const detailedMatches = (await Promise.all(detailedPromises)).filter(Boolean);
        console.log(`📊 Category ${category.name} detailed matches:`, detailedMatches);
        
        return {
          category,
          matches: detailedMatches
        };
      });
      
      const results = await Promise.all(promises);
      console.log('📊 Admin category matches results:', results);
      return results;
    },
    enabled: !!categories?.length
  });

  // Loading state
  if (categoriesLoading || teamsLoading || categoryMatches.isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Učitavanje statistika...</div>
      </div>
    );
  }

  // Error state
  if (categoriesError || categoryMatches.error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-red-600">
          Greška pri učitavanju podataka: {(categoriesError as any)?.message || (categoryMatches.error as any)?.message}
        </div>
      </div>
    );
  }

  const categoryData = categoryMatches.data || [];
  console.log('📊 Final category data:', categoryData);
  
  // Statistike po kategorijama - samo broj golova
  const categoryGoalStats = Array.isArray(categoryData) ? categoryData.map(({ category, matches }) => {
    const goals = Array.isArray(matches) ? matches.reduce((total: number, match: any) => 
      total + (match?.goals?.length || 0), 0) : 0;

    return {
      name: category.name,
      category_id: category.category_id,
      goals
    };
  }).sort((a, b) => b.goals - a.goals) : []; // Sortiranje po broju golova (opadajuće)

  // Ukupan broj golova
  const totalGoals = categoryGoalStats.reduce((total, cat) => total + cat.goals, 0);


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Target className="w-6 h-6 text-green-600" />
        <h2 className="text-2xl font-bold">Statistike golova po kategorijama</h2>
      </div>

      {/* Ukupan broj golova */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-lg font-medium">Ukupan broj golova</CardTitle>
          <Target className="h-6 w-6 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-green-600">{totalGoals}</div>
          <p className="text-sm text-muted-foreground">
            golova u svim kategorijama
          </p>
        </CardContent>
      </Card>

      {/* Golovi po kategorijama */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Golovi po kategorijama (sortirano)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryGoalStats.map((category, index) => (
              <div key={category.category_id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm font-bold text-green-600">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{category.name}</h3>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">{category.goals}</div>
                  <p className="text-sm text-muted-foreground">golova</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStatistics;