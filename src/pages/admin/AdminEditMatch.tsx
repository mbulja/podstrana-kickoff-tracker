import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Users } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const AdminEditMatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const matchId = Number(id);

  // One call for match info
  const { data: match, isLoading: matchLoading } = useQuery({
    queryKey: ['match-full-details', matchId],
    queryFn: () => apiClient.get(api.public.getMatchFullDetails(matchId)),
    enabled: !!matchId,
    staleTime: 30000,
  });

  // One call for all players from both teams with in_lineup flag
  const { data: players = [] } = useQuery({
    queryKey: ['admin-available-players', matchId],
    queryFn: () => apiClient.get(api.admin.getAvailablePlayersForMatch(matchId)),
    enabled: !!matchId,
    staleTime: 0,
  });

  const addMutation = useMutation({
    mutationFn: (playerId: number) =>
      apiClient.post(api.admin.addPlayerToMatch(), { match_id: matchId, player_id: playerId }),
    onMutate: async (playerId) => {
      await queryClient.cancelQueries({ queryKey: ['admin-available-players', matchId] });
      const prev = queryClient.getQueryData(['admin-available-players', matchId]);
      queryClient.setQueryData(['admin-available-players', matchId], (old: any[]) =>
        old?.map(p => p.player_id === playerId ? { ...p, in_lineup: true } : p) ?? old
      );
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      queryClient.setQueryData(['admin-available-players', matchId], ctx?.prev);
      toast({ title: 'Greška pri dodavanju igrača', variant: 'destructive' });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-available-players', matchId] }),
  });

  const removeMutation = useMutation({
    mutationFn: (matchPlayerId: number) =>
      apiClient.delete(api.admin.removePlayerFromMatch(matchPlayerId)),
    onMutate: async (_matchPlayerId) => {
      await queryClient.cancelQueries({ queryKey: ['admin-available-players', matchId] });
      const prev = queryClient.getQueryData(['admin-available-players', matchId]);
      // Will be refreshed on settled; optimistic handled by findAndUpdate below
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      queryClient.setQueryData(['admin-available-players', matchId], ctx?.prev);
      toast({ title: 'Greška pri uklanjanju igrača', variant: 'destructive' });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-available-players', matchId] });
    },
  });

  const handleToggle = (player: any) => {
    if (player.in_lineup) {
      // Optimistic: mark as not in lineup immediately
      queryClient.setQueryData(['admin-available-players', matchId], (old: any[]) =>
        old?.map(p => p.player_id === player.player_id ? { ...p, in_lineup: false, match_player_id: null } : p) ?? old
      );
      removeMutation.mutate(player.match_player_id);
    } else {
      addMutation.mutate(player.player_id);
    }
  };

  // Group players by team
  const teamIds: number[] = Array.from(new Set((players as any[]).map((p: any) => p.team_id)));

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <div className="container mx-auto px-4 py-8">

        <div className="flex items-center mb-8 gap-4">
          <Button variant="ghost" onClick={() => navigate('/admin/matches')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Natrag
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Postava utakmice</h1>
            {matchLoading ? (
              <div className="h-5 w-56 bg-gray-200 animate-pulse rounded mt-1" />
            ) : match ? (
              <p className="text-gray-500 text-sm mt-1">
                {match.home_team_name || match.teams?.[0]} vs {match.away_team_name || match.teams?.[1]}
                {match.match_date ? ` · ${new Date(match.match_date).toLocaleDateString('hr-HR')}` : ''}
              </p>
            ) : null}
          </div>
        </div>

        {(players as any[]).length === 0 && !matchLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-400">
              Nema registriranih igrača za timove u ovoj utakmici.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {teamIds.map(teamId => {
              const teamPlayers = (players as any[]).filter((p: any) => p.team_id === teamId);
              const teamName = teamPlayers[0]?.team_name ?? `Tim ${teamId}`;
              const inLineupCount = teamPlayers.filter((p: any) => p.in_lineup).length;
              return (
                <Card key={teamId}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        {teamName}
                      </span>
                      <span className="text-sm font-normal text-gray-500">{inLineupCount} / {teamPlayers.length} u postavi</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {teamPlayers.map((player: any) => (
                        <div
                          key={player.player_id}
                          className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleToggle(player)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                              player.in_lineup
                                ? 'bg-blue-600 border-blue-600'
                                : 'border-gray-300 bg-white'
                            }`}>
                              {player.in_lineup && (
                                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 8">
                                  <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                              )}
                            </div>
                            <span className={`text-sm ${player.in_lineup ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
                              {player.first_name} {player.last_name}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button onClick={() => navigate('/admin/matches')}>
            Spremi i zatvori
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminEditMatch;
