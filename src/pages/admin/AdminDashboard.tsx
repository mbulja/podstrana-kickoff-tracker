
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminStatistics from '@/components/admin/AdminStatistics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Target,
  TrendingUp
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

  const liveMatches = todayMatches?.filter((match: any) => match.status === 'uživo') || [];
  const scheduledMatches = todayMatches?.filter((match: any) => match.status === 'zakazana') || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tournament Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your tournament efficiently</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Statistics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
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
                  <CardTitle className="text-sm font-medium">Scheduled Today</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{scheduledMatches.length}</div>
                </CardContent>
              </Card>
            </div>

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
          </TabsContent>

          <TabsContent value="statistics">
            <AdminStatistics />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
