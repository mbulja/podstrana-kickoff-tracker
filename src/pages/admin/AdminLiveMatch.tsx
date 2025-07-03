import React, { useState, useEffect } from 'react';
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
  CheckCircle,
  Square
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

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

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Validate and parse match ID
  const matchId = id ? parseInt(id) : null;
  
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

  console.log('=== API URLs BEING USED ===');
  console.log('Match details URL:', api.public.getMatchFullDetails(matchId));
  console.log('Goals URL (PUBLIC):', api.public.getGoalsByMatch(matchId));
  console.log('Cards URL (PUBLIC):', api.public.getCardsByMatch(matchId));
  console.log('Players URL (ADMIN):', api.admin.getPlayersByMatch(matchId));
  console.log('=== END API URLs ===');

  // Fetch match details from public endpoint
  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['admin-match-details', matchId],
    queryFn: async () => {
      console.log('Fetching match details for match ID:', matchId);
      try {
        const fullDetails = await apiClient.get(api.public.getMatchFullDetails(matchId));
        console.log('Full match details response:', fullDetails);
        return fullDetails;
      } catch (error) {
        console.error('Error fetching match details:', error);
        throw error;
      }
    },
    refetchInterval: 2000,
    enabled: !!matchId && !isNaN(matchId)
  });

  // Fetch teams for this match
  const { data: matchTeams = [] } = useQuery({
    queryKey: ['match-teams', matchId],
    queryFn: async () => {
      if (!matchDetails) return [];
      
      // Get team IDs from match details
      const homeTeamId = matchDetails.home_team_id;
      const awayTeamId = matchDetails.away_team_id;
      
      if (!homeTeamId || !awayTeamId) return [];
      
      // Return team data we already have from match details
      return [
        {
          team_id: homeTeamId,
          team_name: matchDetails.home_team_name || matchDetails.teams?.[0] || 'Home Team'
        },
        {
          team_id: awayTeamId,
          team_name: matchDetails.away_team_name || matchDetails.teams?.[1] || 'Away Team'
        }
      ];
    },
    enabled: !!matchDetails
  });

  // Fetch goals for this match from PUBLIC endpoint (same as goals work)
  const { data: goals = [], refetch: refetchGoals } = useQuery({
    queryKey: ['public-match-goals', matchId],
    queryFn: async () => {
      console.log('Fetching PUBLIC goals for match ID:', matchId);
      const url = api.public.getGoalsByMatch(matchId);
      console.log('Public Goals API URL:', url);
      const result = await apiClient.get(url);
      console.log('Public goals response:', result);
      return result;
    },
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: 2000,
    staleTime: 0
  });

  // Fetch cards for this match from PUBLIC endpoint (same as goals work)
  const { data: cards = [], refetch: refetchCards } = useQuery({
    queryKey: ['public-match-cards', matchId],
    queryFn: async () => {
      console.log('Fetching PUBLIC cards for match ID:', matchId);
      const url = api.public.getCardsByMatch(matchId);
      console.log('Public Cards API URL:', url);
      const result = await apiClient.get(url);
      console.log('Public cards response:', result);
      return result;
    },
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: 2000,
    staleTime: 0
  });

  // Fetch players for this match from admin endpoint
  const { data: matchPlayers, refetch: refetchPlayers } = useQuery({
    queryKey: ['admin-match-players', matchId],
    queryFn: async () => {
      console.log('Fetching admin players for match ID:', matchId);
      const url = api.admin.getPlayersByMatch(matchId);
      console.log('Admin Players API URL:', url);
      const result = await apiClient.get(url);
      console.log('Admin players response:', result);
      return result;
    },
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: 2000
  });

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

  // Force refresh functions
  const forceRefreshGoals = async () => {
    console.log('Force refreshing goals...');
    queryClient.removeQueries({ queryKey: ['public-match-goals', matchId] });
    await refetchGoals();
  };

  const forceRefreshCards = async () => {
    console.log('Force refreshing cards...');
    queryClient.removeQueries({ queryKey: ['public-match-cards', matchId] });
    await refetchCards();
  };

  const forceRefreshPlayers = async () => {
    console.log('Force refreshing players...');
    queryClient.removeQueries({ queryKey: ['admin-match-players', matchId] });
    await refetchPlayers();
  };

  // Debug logging
  console.log('=== ADMIN LIVE MATCH DEBUG ===');
  console.log('Match ID:', matchId);
  console.log('Match details:', matchDetails);
  console.log('Goals data:', goals);
  console.log('Cards data:', cards);
  console.log('Match players:', matchPlayers);
  console.log('Match teams:', matchTeams);
  console.log('Current API base URL:', api.admin.getGoals(1).split('/api/')[0]);
  console.log('=== END DEBUG ===');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading match details...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-red-600">
            <div className="mb-4">Error loading match details</div>
            <div className="text-sm bg-red-50 p-4 rounded max-w-md mx-auto">
              {error.message}
            </div>
            <Button 
              className="mt-4" 
              onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-match-details'] })}
            >
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const match = matchDetails;

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Live Match Control</h1>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-xl">{match?.home_team_name || match?.teams?.[0]} vs {match?.away_team_name || match?.teams?.[1]}</span>
            <Badge className={match?.status === 'uživo' ? 'bg-red-500 animate-pulse' : 'bg-green-500'}>
              {match?.status === 'uživo' ? 'LIVE' : match?.status}
            </Badge>
            <span className="text-gray-600">
              {new Date(match?.match_date).toLocaleDateString()} • {match?.match_time}
            </span>
          </div>
          {/* Show current penalty scores if they exist */}
          {(match?.penalty_home !== null || match?.penalty_away !== null) && (
            <div className="mt-2 p-2 bg-yellow-100 rounded-lg">
              <span className="text-sm font-medium text-yellow-800">
                Penalty Scores: {match?.penalty_home || 0} - {match?.penalty_away || 0}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {/* End Match Button - Only show for live matches */}
          {match?.status === 'uživo' && (
            <Card>
              <CardHeader>
                <CardTitle>Match Control</CardTitle>
              </CardHeader>
              <CardContent>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Square className="w-4 h-4 mr-2" />
                      End Match
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>End Match</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to end this match? This action cannot be undone.
                        The match status will be changed to "finished".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => endMatchMutation.mutate()}
                        disabled={endMatchMutation.isPending}
                      >
                        {endMatchMutation.isPending ? 'Ending...' : 'End Match'}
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
                            {player.first_name} {player.last_name}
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
                          {player.first_name} {player.last_name}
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
                  <Label>Home Team Penalties ({match?.home_team_name || 'Home'})</Label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={penaltyForm.penalty_home}
                    onChange={(e) => setPenaltyForm(prev => ({ ...prev, penalty_home: e.target.value }))}
                    placeholder={`${match?.home_team_name || 'Home'} penalties`}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Away Team Penalties ({match?.away_team_name || 'Away'})</Label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={penaltyForm.penalty_away}
                    onChange={(e) => setPenaltyForm(prev => ({ ...prev, penalty_away: e.target.value }))}
                    placeholder={`${match?.away_team_name || 'Away'} penalties`}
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
                Goals ({Array.isArray(goals) ? goals.length : 0})
                <Button
                  size="sm"
                  variant="outline"
                  onClick={forceRefreshGoals}
                  className="ml-auto"
                >
                  Force Refresh
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {goals && Array.isArray(goals) && goals.length > 0 ? (
                  goals.map((goal: any, index: number) => (
                    <div key={goal.goal_id || index} className="flex justify-between items-center p-3 bg-green-50 rounded">
                      <div>
                        <div className="font-medium">
                          {goal.player_name || `${goal.first_name} ${goal.last_name}` || 'Unknown Player'}
                          {goal.is_own_goal && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              Own Goal
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {goal.minute || goal.goal_minute || 'N/A'}'
                        </div>
                        {goal.scoring_team_name && (
                          <div className="text-xs text-gray-500">
                            Team: {goal.scoring_team_name}
                          </div>
                        )}
                        <div className="text-xs text-gray-400">
                          Goal ID: {goal.goal_id || 'N/A'}
                        </div>
                      </div>
                      {goal.goal_id && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteGoalMutation.mutate(goal.goal_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center p-4">
                    <p className="text-gray-500">No goals found</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Cards */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Cards ({Array.isArray(cards) ? cards.length : 0})
                <Button
                  size="sm"
                  variant="outline"
                  onClick={forceRefreshCards}
                  className="ml-auto"
                >
                  Force Refresh
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cards && Array.isArray(cards) && cards.length > 0 ? (
                  cards.map((card: any, index: number) => (
                    <div key={card.card_id || index} className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                      <div>
                        <div className="font-medium">{card.player_name || `${card.first_name} ${card.last_name}` || 'Unknown Player'}</div>
                        <div className="text-sm text-gray-600 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {card.minute}'
                          <Badge className={card.card_type === 'Žuti' ? 'bg-yellow-500' : 'bg-red-500'}>
                            {card.card_type}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-400">
                          Card ID: {card.card_id || 'N/A'}
                        </div>
                      </div>
                      {card.card_id && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteCardMutation.mutate(card.card_id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center p-4">
                    <p className="text-gray-500">No cards found</p>
                    <div className="text-xs text-gray-400 mt-2">
                      Debug: Cards array length = {Array.isArray(cards) ? cards.length : 'Not array'}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Match Players Debug */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Match Players Debug ({Array.isArray(matchPlayers) ? matchPlayers.length : 0})
              <Button
                size="sm"
                variant="outline"
                onClick={forceRefreshPlayers}
                className="ml-auto"
              >
                Force Refresh Players
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {matchPlayers && Array.isArray(matchPlayers) && matchPlayers.length > 0 ? (
                matchPlayers.map((player: any, index: number) => (
                  <div key={player.player_id || index} className="p-2 bg-gray-50 rounded">
                    <div className="font-medium">{player.first_name} {player.last_name}</div>
                    <div className="text-xs text-gray-500">
                      Player ID: {player.player_id} | Match Player ID: {player.match_player_id}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center p-4">
                  <p className="text-gray-500">No players found</p>
                  <div className="text-xs text-gray-400 mt-2">
                    Debug: Players array = {JSON.stringify(matchPlayers)}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminLiveMatch;
