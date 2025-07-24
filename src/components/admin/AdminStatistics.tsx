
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
  const { data: matches, isLoading: matchesLoading, error: matchesError } = useQuery({
    queryKey: ['admin-matches'],
    queryFn: async () => {
      console.log('📊 Fetching admin matches...');
      console.log('📊 URL:', api.admin.getAllMatches());
      const result = await apiClient.get(api.admin.getAllMatches());
      console.log('📊 Admin matches result:', result);
      return result;
    }
  });

  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      console.log('📊 Fetching categories...');
      console.log('📊 URL:', api.public.getCategories());
      const result = await apiClient.get(api.public.getCategories());
      console.log('📊 Categories result:', result);
      return result;
    }
  });

  console.log('📊 Loading states:', { matchesLoading, categoriesLoading });
  console.log('📊 Errors:', { matchesError, categoriesError });
  console.log('📊 Data received:', { matches: matches?.length, categories: categories?.length });

  const playedMatches = matches?.filter((match: any) => match.status === 'odigrano') || [];
  console.log('📊 Played matches:', playedMatches.length);

  // Detaljni podaci za sve odigrane utakmice
  const { data: detailedMatches, isLoading: detailedLoading } = useQuery({
    queryKey: ['detailed-matches'],
    queryFn: async () => {
      if (!playedMatches.length) {
        console.log('📊 No played matches to fetch details for');
        return [];
      }
      console.log('📊 Fetching details for', playedMatches.length, 'matches');
      const promises = playedMatches.map((match: any) => 
        apiClient.get(api.public.getMatchFullDetails(match.match_id))
      );
      const results = await Promise.all(promises);
      console.log('📊 Detailed matches results:', results);
      return results;
    },
    enabled: playedMatches.length > 0
  });

  // Podaci o svim timovima za izračun starosti
  const { data: allTeams, isLoading: teamsLoading } = useQuery({
    queryKey: ['all-teams'],
    queryFn: async () => {
      console.log('📊 Fetching all teams...');
      const result = await apiClient.get(api.public.getTeams());
      console.log('📊 All teams result:', result);
      return result;
    }
  });

  // Loading state
  if (matchesLoading || categoriesLoading || detailedLoading || teamsLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Učitavanje statistika...</div>
      </div>
    );
  }

  // Error state
  if (matchesError || categoriesError) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-red-600">
          Greška pri učitavanju podataka: {(matchesError as any)?.message || (categoriesError as any)?.message}
        </div>
      </div>
    );
  }
  const totalMatches = matches?.length || 0;

  // Izračunaj ukupne statistike
  const totalGoals = detailedMatches?.reduce((total: number, match: any) => {
    return total + (match?.goals?.length || 0);
  }, 0) || 0;

  const totalCards = detailedMatches?.reduce((total: number, match: any) => {
    return total + (match?.cards?.length || 0);
  }, 0) || 0;

  // Statistike golova po timovima
  const teamGoalsStats = detailedMatches?.reduce((acc: any, match: any) => {
    match?.goals?.forEach((goal: any) => {
      const teamName = goal.team_name;
      if (!acc[teamName]) {
        acc[teamName] = { goals: 0, matches: new Set() };
      }
      acc[teamName].goals++;
      acc[teamName].matches.add(match.match_id);
    });
    return acc;
  }, {}) || {};

  // Najbolji tim po golovima
  const topScoringTeam = Object.entries(teamGoalsStats)
    .map(([teamName, stats]: [string, any]) => ({
      teamName,
      goals: stats.goals,
      matches: stats.matches.size,
      efficiency: (stats.goals / stats.matches.size).toFixed(1)
    }))
    .sort((a, b) => b.goals - a.goals)[0];

  // Statistike po kategorijama
  const categoryStats = categories?.map((category: any) => {
    const categoryMatches = detailedMatches?.filter((match: any) => 
      match?.category_id === category.category_id
    ) || [];
    
    const goals = categoryMatches.reduce((total: number, match: any) => 
      total + (match?.goals?.length || 0), 0
    );
    
    const cards = categoryMatches.reduce((total: number, match: any) => 
      total + (match?.cards?.length || 0), 0
    );

    const playedCategoryMatches = categoryMatches.filter(match => match.status === 'odigrano');

    return {
      ...category,
      matches: playedCategoryMatches.length,
      goals,
      cards,
      efficiency: playedCategoryMatches.length > 0 ? (goals / playedCategoryMatches.length).toFixed(1) : '0.0'
    };
  }) || [];

  // Izračun starosti timova
  const teamAges = allTeams?.map((team: any) => {
    const teamPlayers = detailedMatches?.reduce((players: any[], match: any) => {
      const matchPlayers = match?.players?.filter((p: any) => p.team_id === team.team_id) || [];
      matchPlayers.forEach((player: any) => {
        if (!players.find(p => p.player_id === player.player_id)) {
          players.push(player);
        }
      });
      return players;
    }, []) || [];

    if (teamPlayers.length === 0) return null;

    const ages = teamPlayers
      .filter((player: any) => player.birth_date)
      .map((player: any) => {
        const birthDate = new Date(player.birth_date);
        const today = new Date();
        return today.getFullYear() - birthDate.getFullYear();
      });

    if (ages.length === 0) return null;

    const avgAge = ages.reduce((sum, age) => sum + age, 0) / ages.length;

    return {
      teamName: team.team_name,
      avgAge: avgAge.toFixed(1),
      playerCount: teamPlayers.length
    };
  }).filter(Boolean) || [];

  const oldestTeam = teamAges.sort((a, b) => parseFloat(b.avgAge) - parseFloat(a.avgAge))[0];
  const youngestTeam = teamAges.sort((a, b) => parseFloat(a.avgAge) - parseFloat(b.avgAge))[0];

  // Top 5 timova po efikasnosti
  const topTeams = Object.entries(teamGoalsStats)
    .map(([teamName, stats]: [string, any]) => ({
      teamName,
      goals: stats.goals,
      matches: stats.matches.size,
      efficiency: (stats.goals / stats.matches.size).toFixed(1)
    }))
    .sort((a, b) => parseFloat(b.efficiency) - parseFloat(a.efficiency))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold">Tournament Statistics</h2>
      </div>

      {/* Osnovne statistike */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Odigrane utakmice</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{playedMatches.length}</div>
            <p className="text-xs text-muted-foreground">
              od ukupno {totalMatches} utakmica
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ukupno golova</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalGoals}</div>
            <p className="text-xs text-muted-foreground">
              {playedMatches.length > 0 ? (totalGoals / playedMatches.length).toFixed(1) : '0'} po utakmici
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ukupno kartona</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{totalCards}</div>
            <p className="text-xs text-muted-foreground">
              {playedMatches.length > 0 ? (totalCards / playedMatches.length).toFixed(1) : '0'} po utakmici
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktivne kategorije</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{categories?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              kategorija u turniru
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Statistike po kategorijama */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Statistike po kategorijama
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categoryStats.map((category: any) => (
              <div key={category.category_id} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-lg">{category.name}</h3>
                  <Badge variant="outline">
                    {category.matches} utakmica
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Golovi:</span>
                    <span className="ml-2 font-semibold text-green-600">{category.goals}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Kartoni:</span>
                    <span className="ml-2 font-semibold text-yellow-600">{category.cards}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Efikasnost:</span>
                    <span className="ml-2 font-semibold text-blue-600">{category.efficiency} gol/utakmica</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tim s najviše golova i statistike starosti */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-500" />
              Najbolji strijelac (tim)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topScoringTeam ? (
              <div className="text-center p-4 border rounded-lg bg-green-50">
                <h3 className="text-2xl font-bold text-green-700 mb-2">{topScoringTeam.teamName}</h3>
                <div className="text-4xl font-bold text-green-600 mb-2">{topScoringTeam.goals}</div>
                <p className="text-sm text-muted-foreground">
                  golova u {topScoringTeam.matches} utakmica ({topScoringTeam.efficiency} po utakmici)
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Nema podataka</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              Statistike starosti
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {oldestTeam && (
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Najstariji tim:</p>
                  <p className="font-semibold">{oldestTeam.teamName}</p>
                  <p className="text-sm text-blue-600">{oldestTeam.avgAge} godina prosjek</p>
                </div>
              )}
              {youngestTeam && (
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Najmlađi tim:</p>
                  <p className="font-semibold">{youngestTeam.teamName}</p>
                  <p className="text-sm text-green-600">{youngestTeam.avgAge} godina prosjek</p>
                </div>
              )}
              {!oldestTeam && !youngestTeam && (
                <p className="text-muted-foreground text-center py-4">Nema podataka o godištima</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Najefikasniji timovi */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Najefikasniji timovi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {topTeams.map((team, index) => (
              <div key={team.teamName} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-semibold">{team.teamName}</p>
                    <p className="text-sm text-muted-foreground">
                      {team.goals} golova u {team.matches} utakmica
                    </p>
                  </div>
                </div>
                <Badge variant="secondary">
                  {team.efficiency} gol/utakmica
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Informacija o podacima */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 text-blue-800">
            <Clock className="w-4 h-4" />
            <p className="text-sm">
              Statistike se ažuriraju automatski na osnovu odigranih utakmica. 
              Podaci uključuju samo završene utakmice sa statusom "odigrano".
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminStatistics;
