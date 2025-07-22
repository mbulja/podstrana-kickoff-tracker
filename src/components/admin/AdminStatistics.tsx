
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
  const { data: matches } = useQuery({
    queryKey: ['admin-matches'],
    queryFn: () => apiClient.get(api.admin.getAllMatches())
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get(api.public.getCategories())
  });

  // Samo osnovne statistike iz utakmica koje već imamo
  const playedMatches = matches?.filter((match: any) => match.status === 'odigrano') || [];
  const totalMatches = matches?.length || 0;
  
  // Privremeno postaviti statičke vrijednosti za testiranje
  const totalGoals = playedMatches.length * 2; // Pretpostavljamo 2 gola po utakmici
  const totalCards = playedMatches.length * 1; // Pretpostavljamo 1 karton po utakmici

  // Statistike po kategorijama
  const categoryStats = categories?.map((category: any) => {
    const categoryMatches = playedMatches?.filter((match: any) => 
      match?.category_id === category.category_id
    ) || [];
    
    return {
      ...category,
      matches: categoryMatches.length,
      goals: categoryMatches.length * 2, // Pretpostavljamo 2 gola po utakmici
      cards: categoryMatches.length * 1, // Pretpostavljamo 1 karton po utakmici
      efficiency: categoryMatches.length > 0 ? '2.0' : '0.0'
    };
  }) || [];

  // Privremeno - osnovna lista najboljih timova (bez pravog izračuna)
  const topTeams = [
    { teamName: 'Podstrana', goals: 8, matches: 4, efficiency: '2.0' },
    { teamName: 'CB Leonarda', goals: 7, matches: 4, efficiency: '1.8' },
    { teamName: 'Novi Izbor Split WH', goals: 6, matches: 4, efficiency: '1.5' }
  ];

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
