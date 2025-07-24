
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Users, 
  Trophy, 
  Play,
  BarChart3,
  Tags,
  Circle,
  Newspaper,
  Building,
  Target
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';

const AdminDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const { data: matches } = useQuery({
    queryKey: ['admin-matches'],
    queryFn: () => apiClient.get(api.admin.getAllMatches())
  });

  const { data: todayMatches } = useQuery({
    queryKey: ['today-matches'],
    queryFn: () => {
      const today = new Date().toISOString().split('T')[0];
      return apiClient.get(api.public.getMatches(today));
    }
  });

  // Dohvaćamo kategorije za statistike
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      console.log('🔍 Fetching categories...');
      const result = await apiClient.get(api.public.getCategories());
      console.log('🔍 Categories result:', result);
      return result;
    }
  });

  // Za svaku kategoriju dohvaćamo utakmice s detaljima
  const categoryMatches = useQuery({
    queryKey: ['admin-category-matches', categories],
    queryFn: async () => {
      if (!categories?.length) {
        console.log('🔍 No categories found, returning empty array');
        return [];
      }
      
      console.log('🔍 Fetching matches for categories:', categories);
      const promises = categories.map(async (category: any) => {
        console.log(`🔍 Fetching matches for category: ${category.name} (ID: ${category.category_id})`);
        const matches = await apiClient.get(api.public.getMatchesByCategory(category.category_id));
        console.log(`🔍 Category ${category.name} matches:`, matches);
        
        const playedMatches = matches.filter((match: any) => match.status === 'odigrano');
        console.log(`🔍 Category ${category.name} played matches:`, playedMatches);
        
        const detailedPromises = playedMatches.map(async (match: any) => {
          try {
            console.log(`🔍 Fetching details for match ID: ${match.match_id}`);
            const details = await apiClient.get(api.public.getMatchFullDetails(match.match_id));
            console.log(`🔍 Match ${match.match_id} full details:`, details);
            console.log(`🔍 Match ${match.match_id} goals:`, details?.goals);
            return details;
          } catch (error) {
            console.error(`🔍 Error fetching details for match ${match.match_id}:`, error);
            return null;
          }
        });
        
        const detailedMatches = (await Promise.all(detailedPromises)).filter(Boolean);
        console.log(`🔍 Category ${category.name} detailed matches:`, detailedMatches);
        
        return {
          category,
          matches: detailedMatches
        };
      });
      
      const results = await Promise.all(promises);
      console.log('🔍 Final category matches results:', results);
      return results;
    },
    enabled: !!categories?.length
  });

  const liveMatches = todayMatches?.filter((match: any) => match.status === 'uživo') || [];
  const scheduledMatches = todayMatches?.filter((match: any) => match.status === 'zakazana') || [];

  // Statistike golova po kategorijama
  const categoryData = categoryMatches.data || [];
  console.log('🔍 Category data for stats:', categoryData);
  
  const categoryGoalStats = Array.isArray(categoryData) ? categoryData.map(({ category, matches }) => {
    console.log(`🔍 Processing category ${category.name}, matches:`, matches);
    const goals = Array.isArray(matches) ? matches.reduce((total: number, match: any) => {
      const matchGoals = match?.goals?.length || 0;
      console.log(`🔍 Match ${match?.match_id} has ${matchGoals} goals`);
      return total + matchGoals;
    }, 0) : 0;
    
    console.log(`🔍 Category ${category.name} total goals: ${goals}`);

    return {
      name: category.name,
      category_id: category.category_id,
      goals
    };
  }).sort((a, b) => b.goals - a.goals) : [];

  const totalGoals = categoryGoalStats.reduce((total, cat) => total + cat.goals, 0);
  console.log('🔍 Total goals across all categories:', totalGoals);
  console.log('🔍 Category goal stats:', categoryGoalStats);

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tournament Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your tournament efficiently</p>
        </div>

        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Matches</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{matches?.length || 0}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Live Matches</CardTitle>
                <Play className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500">{liveMatches.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Matches</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{todayMatches?.length || 0}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
                <Target className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{totalGoals}</div>
              </CardContent>
            </Card>
          </div>

          {/* Goals by Category */}
          {categoryGoalStats.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Golovi po kategorijama
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categoryGoalStats.map((category, index) => (
                    <div key={category.category_id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm font-bold text-green-600">
                          {index + 1}
                        </div>
                        <div>
                          <h3 className="font-semibold">{category.name}</h3>
                        </div>
                      </div>
                      <div className="text-xl font-bold text-green-600">{category.goals}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-red-500" />
                  Live Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                {liveMatches.length > 0 ? (
                  <div className="space-y-2">
                    {liveMatches.slice(0, 3).map((match: any) => (
                      <div key={match.match_id} className="flex justify-between items-center p-2 bg-red-50 rounded">
                        <span className="text-sm">{match.teams?.join(' vs ')}</span>
                        <Button 
                          size="sm" 
                          onClick={() => navigate(`/admin/match/${match.match_id}/live`)}
                        >
                          Manage
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No live matches</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Today's Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                {scheduledMatches.length > 0 ? (
                  <div className="space-y-2">
                    {scheduledMatches.slice(0, 3).map((match: any) => (
                      <div key={match.match_id} className="flex justify-between items-center p-2 bg-blue-50 rounded">
                        <div>
                          <div className="text-sm font-medium">{match.teams?.join(' vs ')}</div>
                          <div className="text-xs text-gray-500">{match.match_time}</div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate('/admin/matches')}
                        >
                          View
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No matches scheduled today</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Tournament Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" onClick={() => navigate('/admin/matches')}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Manage Matches
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/bracket')}>
                  <Target className="w-4 h-4 mr-2" />
                  Tournament Bracket
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/teams')}>
                  <Users className="w-4 h-4 mr-2" />
                  Manage Teams
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/players')}>
                  <Trophy className="w-4 h-4 mr-2" />
                  Manage Players
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Newspaper className="w-5 h-5" />
                  Content & Sponsors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" onClick={() => navigate('/admin/news')}>
                  <Newspaper className="w-4 h-4 mr-2" />
                  Manage News
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/sponsors')}>
                  <Building className="w-4 h-4 mr-2" />
                  Manage Sponsors
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/categories')}>
                  <Tags className="w-4 h-4 mr-2" />
                  Categories
                </Button>
                <Button className="w-full" variant="outline" onClick={() => navigate('/admin/rounds')}>
                  <Circle className="w-4 h-4 mr-2" />
                  Rounds
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
