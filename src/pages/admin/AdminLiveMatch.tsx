import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { 
  Plus, 
  Trash2, 
  Clock, 
  Target,
  AlertTriangle,

  Square
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useMatchSocket } from '@/hooks/useMatchSocket';

const AdminLiveMatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [goalForm, setGoalForm] = useState({
    player_id: '',
    goal_minute: '',
    goal_type: 'regular', // 'regular' or 'own_goal'
    team_id: ''
  });
  const [cardForm, setCardForm] = useState({ player_id: '', card_type_id: '1', minute: '' });
  const [penaltyForm, setPenaltyForm] = useState({ penalty_home: '', penalty_away: '' });
  const [walkoverLoserTeamId, setWalkoverLoserTeamId] = useState<string>('');
  const [walkoverDialogOpen, setWalkoverDialogOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Validate and parse match ID
  const matchId = id ? parseInt(id) : null;
  useMatchSocket(matchId);
  
  // Don't render anything if matchId is invalid
  if (!matchId || isNaN(matchId)) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-red-600">
            Invalid match ID. Please check the URL and try again.
          </div>
        </div>
      </div>
    );
  }

  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['admin-match-details', matchId],
    queryFn: () => apiClient.get(api.public.getMatchFullDetails(matchId)),
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: (query: any) => query.state.data?.status === 'uživo' ? 10000 : false,
  });

  const isLive = matchDetails?.status === 'uživo';

  const { data: goals = [], refetch: refetchGoals } = useQuery({
    queryKey: ['public-match-goals', matchId],
    queryFn: () => apiClient.get(api.public.getGoalsByMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: isLive ? 10000 : false,
    staleTime: 0,
  });

  const { data: cards = [], refetch: refetchCards } = useQuery({
    queryKey: ['public-match-cards', matchId],
    queryFn: () => apiClient.get(api.public.getCardsByMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: isLive ? 10000 : false,
    staleTime: 0,
  });

  const { data: matchPlayers = [] } = useQuery({
    queryKey: ['admin-match-players', matchId],
    queryFn: () => apiClient.get(api.admin.getPlayersByMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId),
    staleTime: 30000,
  });

  const { data: availablePlayers = [] } = useQuery({
    queryKey: ['admin-available-players', matchId],
    queryFn: () => apiClient.get(api.admin.getAvailablePlayersForMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId),
    staleTime: 30000,
  });

  // Derive teams from matchDetails — no separate query needed
  const matchTeams = matchDetails ? [
    { team_id: matchDetails.home_team_id, team_name: matchDetails.home_team_name || matchDetails.teams?.[0] || 'Domaćin' },
    { team_id: matchDetails.away_team_id, team_name: matchDetails.away_team_name || matchDetails.teams?.[1] || 'Gost' },
  ] : [];

  // Players who share first+last name with someone else in the lineup -- show their
  // birth date in the dropdown so the admin can tell them apart when scoring/carding.
  const duplicateNamePlayerIds = useMemo(() => {
    const counts = new Map<string, number>();
    (matchPlayers as any[]).forEach((p: any) => {
      const key = `${p.first_name} ${p.last_name}`.trim().toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    const ids = new Set<number>();
    (matchPlayers as any[]).forEach((p: any) => {
      const key = `${p.first_name} ${p.last_name}`.trim().toLowerCase();
      if ((counts.get(key) ?? 0) > 1) ids.add(p.player_id);
    });
    return ids;
  }, [matchPlayers]);

  const formatPlayerOptionLabel = (player: any) => {
    const base = `${player.first_name} ${player.last_name}`;
    const team = player.team_name ? ` (${player.team_name})` : '';
    if (duplicateNamePlayerIds.has(player.player_id) && player.birth_date) {
      const dob = new Date(player.birth_date).toLocaleDateString('hr-HR');
      return `${base} — r. ${dob}${team}`;
    }
    return `${base}${team}`;
  };

  // Add penalty scores mutation
  const addPenaltyMutation = useMutation({
    mutationFn: (data: any) => apiClient.put(api.admin.addPenaltyScores(matchId), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Penalty scores added successfully" });
      setPenaltyForm({ penalty_home: '', penalty_away: '' });
    },
    onError: (error) => {
      console.error('Error adding penalty scores:', error);
      toast({ title: "Error adding penalty scores", variant: "destructive" });
    }
  });

  // Clear penalty scores mutation
  const clearPenaltyMutation = useMutation({
    mutationFn: () => apiClient.delete(api.admin.clearPenaltyScores(matchId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Penalty scores cleared successfully" });
    },
    onError: (error) => {
      console.error('Error clearing penalty scores:', error);
      toast({ title: "Error clearing penalty scores", variant: "destructive" });
    }
  });

  // Updated add goal mutation to handle own goals
  const addGoalMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addGoal(), data),
    onSuccess: async () => {
      console.log('Goal added successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['public-match-goals', matchId] });
      // Immediately refetch goals
      await refetchGoals();
      // Also invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['public-match-goals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Goal added successfully" });
      setGoalForm({ player_id: '', goal_minute: '', goal_type: 'regular', team_id: '' });
    },
    onError: (error) => {
      console.error('Error adding goal:', error);
      toast({ title: "Error adding goal", variant: "destructive" });
    }
  });

  // Add card mutation
  const addCardMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addCard(), data),
    onSuccess: async () => {
      console.log('Card added successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['public-match-cards', matchId] });
      // Immediately refetch cards
      await refetchCards();
      queryClient.invalidateQueries({ queryKey: ['public-match-cards'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Card added successfully" });
      setCardForm({ player_id: '', card_type_id: '1', minute: '' });
    },
    onError: (error) => {
      console.error('Error adding card:', error);
      toast({ title: "Error adding card", variant: "destructive" });
    }
  });

  // Delete goal mutation with immediate refetch
  const deleteGoalMutation = useMutation({
    mutationFn: (goalId: number) => apiClient.delete(api.admin.deleteGoal(goalId)),
    onSuccess: async () => {
      console.log('Goal deleted successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['public-match-goals', matchId] });
      // Immediately refetch goals
      await refetchGoals();
      queryClient.invalidateQueries({ queryKey: ['public-match-goals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Goal deleted successfully" });
    }
  });

  // Delete card mutation
  const deleteCardMutation = useMutation({
    mutationFn: (cardId: number) => apiClient.delete(api.admin.deleteCard(cardId)),
    onSuccess: async () => {
      console.log('Card deleted successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['public-match-cards', matchId] });
      // Immediately refetch cards
      await refetchCards();
      queryClient.invalidateQueries({ queryKey: ['public-match-cards'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Card deleted successfully" });
    }
  });

  // Walkover / Predaja mutation
  const walkovertMutation = useMutation({
    mutationFn: (loserTeamId: number) =>
      apiClient.put(api.admin.walkovertMatch(matchId), { loser_team_id: loserTeamId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      setWalkoverDialogOpen(false);
      setWalkoverLoserTeamId('');
      toast({ title: 'Predaja evidentirana', description: 'Rezultat 3:0 je upisan, pobjednik ide dalje u kostur.' });
    },
    onError: (error: any) => {
      toast({ title: 'Greška', description: error?.message || 'Greška pri evidentiranju predaje.', variant: 'destructive' });
    },
  });

  // End match mutation
  const endMatchMutation = useMutation({
    mutationFn: async () => {
      return apiClient.put(api.admin.endMatch(matchId), {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Match Ended",
        description: "The match has been successfully ended"
      });
      // Optionally redirect back to matches page
      // navigate('/admin/matches');
    },
    onError: (error) => {
      console.error('Error ending match:', error);
      toast({
        title: "Error",
        description: `Failed to end match: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    
    const isOwnGoal = goalForm.goal_type === 'own_goal';
    
    console.log('=== GOAL FORM DEBUG ===');
    console.log('Goal form state:', goalForm);
    console.log('Is own goal:', isOwnGoal);
    console.log('Player ID:', goalForm.player_id);
    console.log('Team ID:', goalForm.team_id);
    console.log('Goal minute:', goalForm.goal_minute);
    console.log('=== END GOAL FORM DEBUG ===');
    
    // Enhanced validation
    if (!goalForm.goal_minute) {
      toast({ title: "Minute je obavezan", variant: "destructive" });
      return;
    }
    
    if (isOwnGoal && !goalForm.team_id) {
      toast({ title: "Tim je obavezan za autogol", variant: "destructive" });
      return;
    }
    
    if (!isOwnGoal && !goalForm.player_id) {
      toast({ title: "Igrač je obavezan za regularni gol", variant: "destructive" });
      return;
    }
    
    // Send the correct data structure to backend
    const goalData = {
      match_id: matchId,
      goal_minute: parseInt(goalForm.goal_minute),
      is_own_goal: isOwnGoal,
      player_id: isOwnGoal ? null : parseInt(goalForm.player_id),
      team_id: isOwnGoal ? parseInt(goalForm.team_id) : null
    };
    
    console.log('=== SENDING TO BACKEND ===');
    console.log('Final goal data:', goalData);
    console.log('API endpoint:', api.admin.addGoal());
    console.log('=== END SENDING TO BACKEND ===');
    
    addGoalMutation.mutate(goalData);
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    console.log('Adding card with data:', {
      match_id: matchId,
      player_id: parseInt(cardForm.player_id),
      card_type_id: parseInt(cardForm.card_type_id),
      minute: parseInt(cardForm.minute)
    });
    addCardMutation.mutate({
      match_id: matchId,
      player_id: parseInt(cardForm.player_id),
      card_type_id: parseInt(cardForm.card_type_id),
      minute: parseInt(cardForm.minute)
    });
  };

  const handleAddPenalty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    
    const penaltyHome = parseInt(penaltyForm.penalty_home);
    const penaltyAway = parseInt(penaltyForm.penalty_away);
    
    if (isNaN(penaltyHome) || isNaN(penaltyAway)) {
      toast({ title: "Invalid penalty scores", variant: "destructive" });
      return;
    }
    
    addPenaltyMutation.mutate({
      penalty_home: penaltyHome,
      penalty_away: penaltyAway
    });
  };

  const addToLineupMutation = useMutation({
    mutationFn: (playerId: number) =>
      apiClient.post(api.admin.addPlayerToMatch(), { match_id: matchId, player_id: playerId }),
    onMutate: async (playerId: number) => {
      await queryClient.cancelQueries({ queryKey: ['admin-available-players', matchId] });
      const prev = queryClient.getQueryData(['admin-available-players', matchId]);
      queryClient.setQueryData(['admin-available-players', matchId], (old: any[]) =>
        old?.map(p => p.player_id === playerId ? { ...p, in_lineup: true } : p) ?? old
      );
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      queryClient.setQueryData(['admin-available-players', matchId], ctx?.prev);
      toast({ title: 'Greška pri dodavanju igrača', variant: 'destructive' });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-players', matchId] });
      queryClient.invalidateQueries({ queryKey: ['admin-available-players', matchId] });
    },
  });

  const removeFromLineupMutation = useMutation({
    mutationFn: (matchPlayerId: number) =>
      apiClient.delete(api.admin.removePlayerFromMatch(matchPlayerId)),
    onMutate: async (matchPlayerId: number) => {
      await queryClient.cancelQueries({ queryKey: ['admin-match-players', matchId] });
      await queryClient.cancelQueries({ queryKey: ['admin-available-players', matchId] });
      const prevPlayers = queryClient.getQueryData(['admin-match-players', matchId]);
      const prevAvailable = queryClient.getQueryData(['admin-available-players', matchId]);
      const removed = (prevPlayers as any[])?.find(p => p.match_player_id === matchPlayerId);
      queryClient.setQueryData(['admin-match-players', matchId], (old: any[]) =>
        old?.filter(p => p.match_player_id !== matchPlayerId) ?? old
      );
      if (removed) {
        queryClient.setQueryData(['admin-available-players', matchId], (old: any[]) =>
          old?.map(p => p.player_id === removed.player_id ? { ...p, in_lineup: false } : p) ?? old
        );
      }
      return { prevPlayers, prevAvailable };
    },
    onError: (_err, _id, ctx) => {
      queryClient.setQueryData(['admin-match-players', matchId], ctx?.prevPlayers);
      queryClient.setQueryData(['admin-available-players', matchId], ctx?.prevAvailable);
      toast({ title: 'Greška pri uklanjanju igrača', variant: 'destructive' });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-players', matchId] });
      queryClient.invalidateQueries({ queryKey: ['admin-available-players', matchId] });
    },
  });


  const match = matchDetails;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Upravljanje utakmicom</h1>
          {isLoading ? (
            <div className="mt-2 h-7 w-64 bg-gray-200 animate-pulse rounded" />
          ) : error ? (
            <div className="mt-2 text-red-600 text-sm">Greška pri učitavanju utakmice. <button onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-match-details'] })} className="underline">Pokušaj ponovo</button></div>
          ) : (
            <div className="flex items-center gap-4 mt-2">
              <span className="text-xl">{match?.home_team_name || match?.teams?.[0]} vs {match?.away_team_name || match?.teams?.[1]}</span>
              <Badge className={isLive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}>
                {isLive ? 'LIVE' : (match?.status ?? '—')}
              </Badge>
              {match?.match_date && new Date(match.match_date).getTime() > 0 && (
                <span className="text-gray-500 text-sm">
                  {new Date(match.match_date).toLocaleDateString('hr-HR')}
                  {match.match_time && match.match_time.slice(0, 5) !== '00:00' ? ` • ${match.match_time.slice(0, 5)}` : ''}
                </span>
              )}
              {(match?.penalty_home != null || match?.penalty_away != null) && (
                <span className="text-sm font-medium text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                  Penali: {match.penalty_home ?? 0} – {match.penalty_away ?? 0}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {/* Match Control — End Match + Predaja */}
          {match?.status !== 'odigrano' && (
            <Card>
              <CardHeader>
                <CardTitle>Kontrola utakmice</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* End Match — only for live matches */}
                {match?.status === 'uživo' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full">
                        <Square className="w-4 h-4 mr-2" />
                        Završi utakmicu
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Završi utakmicu</AlertDialogTitle>
                        <AlertDialogDescription>
                          Jesi li siguran/na da želiš završiti utakmicu? Ova radnja se ne može poništiti.
                          Status utakmice će biti promijenjen u "odigrano".
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Odustani</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => endMatchMutation.mutate()}
                          disabled={endMatchMutation.isPending}
                        >
                          {endMatchMutation.isPending ? 'Završava se...' : 'Završi'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}

                {/* Predaja (W/O) — for any non-finished match */}
                <AlertDialog open={walkoverDialogOpen} onOpenChange={setWalkoverDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full border-orange-400 text-orange-600 hover:bg-orange-50">
                      Predaja (W/O)
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Predaja (W/O)</AlertDialogTitle>
                      <AlertDialogDescription>
                        Odaberi ekipu koja predaje. Drugoj ekipi biti će upisana pobjeda 3:0 bez golova.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4 space-y-2">
                      {matchTeams.map((team: any) => (
                        <button
                          key={team.team_id}
                          type="button"
                          onClick={() => setWalkoverLoserTeamId(team.team_id.toString())}
                          className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${
                            walkoverLoserTeamId === team.team_id.toString()
                              ? 'border-orange-400 bg-orange-50 font-semibold text-orange-700'
                              : 'border-gray-200 hover:border-gray-400'
                          }`}
                        >
                          {team.team_name} — predaje
                        </button>
                      ))}
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel onClick={() => setWalkoverLoserTeamId('')}>Odustani</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          if (walkoverLoserTeamId) {
                            walkovertMutation.mutate(parseInt(walkoverLoserTeamId));
                          }
                        }}
                        disabled={!walkoverLoserTeamId || walkovertMutation.isPending}
                        className="bg-orange-500 hover:bg-orange-600"
                      >
                        {walkovertMutation.isPending ? 'Sprema se...' : 'Potvrdi predaju'}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          )}

          {/* Updated Add Goal Form with Own Goal Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Add Goal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddGoal} className="space-y-4">
                {/* Goal Type Selection */}
                <div className="space-y-2">
                  <Label>Goal Type</Label>
                  <RadioGroup 
                    value={goalForm.goal_type} 
                    onValueChange={(value) => setGoalForm(prev => ({ 
                      ...prev, 
                      goal_type: value,
                      player_id: '', // Reset selections when changing type
                      team_id: ''
                    }))}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="regular" id="regular" />
                      <Label htmlFor="regular">Regular Goal</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="own_goal" id="own_goal" />
                      <Label htmlFor="own_goal">Own Goal (Autogol)</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Conditional Player/Team Selection */}
                {goalForm.goal_type === 'regular' ? (
                  <div className="space-y-2">
                    <Label>Player</Label>
                    <Select 
                      value={goalForm.player_id} 
                      onValueChange={(value) => setGoalForm(prev => ({ ...prev, player_id: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select player" />
                      </SelectTrigger>
                      <SelectContent>
                        {matchPlayers?.map((player: any) => (
                          <SelectItem key={player.player_id} value={player.player_id.toString()}>
                            {formatPlayerOptionLabel(player)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>Team (that scored the own goal)</Label>
                    <Select 
                      value={goalForm.team_id} 
                      onValueChange={(value) => setGoalForm(prev => ({ ...prev, team_id: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select team" />
                      </SelectTrigger>
                      <SelectContent>
                        {matchTeams?.map((team: any) => (
                          <SelectItem key={team.team_id} value={team.team_id.toString()}>
                            {team.team_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label>Minute</Label>
                  <Input
                    type="number"
                    min="1"
                    max="120"
                    value={goalForm.goal_minute}
                    onChange={(e) => setGoalForm(prev => ({ ...prev, goal_minute: e.target.value }))}
                    placeholder="Goal minute"
                  />
                </div>
                
                <Button type="submit" className="w-full" disabled={addGoalMutation.isPending}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add {goalForm.goal_type === 'own_goal' ? 'Own Goal' : 'Goal'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Add Card Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Add Card
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddCard} className="space-y-4">
                <div className="space-y-2">
                  <Label>Player</Label>
                  <Select 
                    value={cardForm.player_id} 
                    onValueChange={(value) => setCardForm(prev => ({ ...prev, player_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select player" />
                    </SelectTrigger>
                    <SelectContent>
                      {matchPlayers?.map((player: any) => (
                        <SelectItem key={player.player_id} value={player.player_id.toString()}>
                          {formatPlayerOptionLabel(player)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Card Type</Label>
                  <Select
                    value={cardForm.card_type_id} 
                    onValueChange={(value) => setCardForm(prev => ({ ...prev, card_type_id: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Yellow Card</SelectItem>
                      <SelectItem value="2">Red Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Minute</Label>
                  <Input
                    type="number"
                    min="1"
                    max="120"
                    value={cardForm.minute}
                    onChange={(e) => setCardForm(prev => ({ ...prev, minute: e.target.value }))}
                    placeholder="Card minute"
                  />
                </div>
                
                <Button type="submit" className="w-full" disabled={addCardMutation.isPending}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Card
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Add Penalty Scores Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Penalty Scores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddPenalty} className="space-y-4">
                <div className="space-y-2">
                  <Label>Home Team Penalties</Label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={penaltyForm.penalty_home}
                    onChange={(e) => setPenaltyForm(prev => ({ ...prev, penalty_home: e.target.value }))}
                    placeholder="Home penalties"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Away Team Penalties</Label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={penaltyForm.penalty_away}
                    onChange={(e) => setPenaltyForm(prev => ({ ...prev, penalty_away: e.target.value }))}
                    placeholder="Away penalties"
                  />
                </div>
                
                <div className="space-y-2">
                  <Button type="submit" className="w-full" disabled={addPenaltyMutation.isPending}>
                    <Plus className="w-4 h-4 mr-2" />
                    Set Penalties
                  </Button>
                  
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => clearPenaltyMutation.mutate()}
                    disabled={clearPenaltyMutation.isPending}
                  >
                    Clear Penalties
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Match Events */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Golovi ({Array.isArray(goals) ? goals.length : 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.isArray(goals) && goals.length > 0 ? (
                  goals.map((goal: any, index: number) => (
                    <div key={goal.goal_id || index} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-800">
                          {goal.is_own_goal
                            ? 'Autogol'
                            : (goal.player_name || `${goal.first_name ?? ''} ${goal.last_name ?? ''}`.trim() || '—')}
                          {goal.is_own_goal && (
                            <Badge variant="outline" className="ml-2 text-xs">Autogol</Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {goal.minute || goal.goal_minute || '?'}'
                          {goal.scoring_team_name && <span className="text-xs ml-1">· {goal.scoring_team_name}</span>}
                        </div>
                      </div>
                      {goal.goal_id && (
                        <Button size="sm" variant="destructive" onClick={() => deleteGoalMutation.mutate(goal.goal_id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-400 text-sm">Još nema golova</div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cards */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Kartoni ({Array.isArray(cards) ? cards.length : 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Array.isArray(cards) && cards.length > 0 ? (
                  cards.map((card: any, index: number) => (
                    <div key={card.card_id || index} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-800">{card.player_name || `${card.first_name} ${card.last_name}` || '—'}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {card.minute}'
                          <Badge className={card.card_type === 'Žuti' ? 'bg-yellow-500' : 'bg-red-500'}>
                            {card.card_type}
                          </Badge>
                        </div>
                      </div>
                      {card.card_id && (
                        <Button size="sm" variant="destructive" onClick={() => deleteCardMutation.mutate(card.card_id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-400 text-sm">Još nema kartona</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Postava utakmice */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Postava utakmice</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

              {/* Lijevo: odabir igrača koji igraju */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">Dodaj igrača u postavu</h3>
                {(availablePlayers as any[]).length === 0 ? (
                  <p className="text-sm text-gray-400 italic">Nema igrača registriranih za timove u ovoj utakmici.</p>
                ) : (
                  <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
                    {/* Group by team */}
                    {Array.from(new Set((availablePlayers as any[]).map((p: any) => p.team_id))).map(teamId => {
                      const teamPlayers = (availablePlayers as any[]).filter((p: any) => p.team_id === teamId);
                      const teamName = teamPlayers[0]?.team_name;
                      return (
                        <div key={teamId} className="mb-3">
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 px-1">{teamName}</div>
                          {teamPlayers.map((player: any) => (
                            <div key={player.player_id} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50">
                              <span className="text-sm text-gray-800">{player.first_name} {player.last_name}</span>
                              {player.in_lineup ? (
                                <span className="text-xs text-green-600 font-semibold">✓ U postavi</span>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 text-xs"
                                  onClick={() => addToLineupMutation.mutate(player.player_id)}
                                  disabled={addToLineupMutation.isPending}
                                >
                                  + Dodaj
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desno: trenutna postava */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">
                  Trenutna postava ({(matchPlayers as any[]).length} igrača)
                </h3>
                {(matchPlayers as any[]).length === 0 ? (
                  <p className="text-sm text-gray-400 italic">Još nije dodан nijedan igrač.</p>
                ) : (
                  <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
                    {Array.from(new Set((matchPlayers as any[]).map((p: any) => p.team_id))).map(teamId => {
                      const teamPlayers = (matchPlayers as any[]).filter((p: any) => p.team_id === teamId);
                      const teamName = teamPlayers[0]?.team_name;
                      return (
                        <div key={teamId} className="mb-3">
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 px-1">{teamName}</div>
                          {teamPlayers.map((player: any) => (
                            <div key={player.match_player_id} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50">
                              <span className="text-sm text-gray-800">{player.first_name} {player.last_name}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs text-red-500 hover:text-red-700 hover:bg-red-50"
                                onClick={() => removeFromLineupMutation.mutate(player.match_player_id)}
                                disabled={removeFromLineupMutation.isPending}
                              >
                                Ukloni
                              </Button>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminLiveMatch;
