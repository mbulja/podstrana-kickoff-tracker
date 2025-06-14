import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import CurrentMinuteControl from '@/components/admin/CurrentMinuteControl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Trash2, 
  Clock, 
  Target,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const AdminLiveMatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [goalForm, setGoalForm] = useState({ player_id: '', goal_minute: '' });
  const [cardForm, setCardForm] = useState({ player_id: '', card_type_id: '1', minute: '' });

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

  // Fetch match details - using the original working approach
  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['admin-match-details', matchId],
    queryFn: async () => {
      console.log('Fetching match details for match ID:', matchId);
      try {
        // Get match from admin matches endpoint
        const allMatches = await apiClient.get(api.admin.getAllMatches());
        const match = allMatches.find((m: any) => m.match_id === matchId);
        
        if (!match) {
          throw new Error('Match not found');
        }
        
        console.log('Found match:', match);
        return match;
      } catch (error) {
        console.error('Error fetching match details:', error);
        throw error;
      }
    },
    refetchInterval: 5000, // Auto refresh every 5 seconds
    enabled: !!matchId && !isNaN(matchId)
  });

  // Fetch goals for this match with enhanced debugging and proper data extraction
  const { data: goals = [], refetch: refetchGoals } = useQuery({
    queryKey: ['match-goals', matchId],
    queryFn: async () => {
      console.log('=== GOALS DEBUG START ===');
      console.log('Fetching goals for match ID:', matchId);
      console.log('API URL:', api.public.getGoalsByMatch(matchId));
      
      try {
        const result = await apiClient.get(api.public.getGoalsByMatch(matchId));
        
        console.log('=== RAW API RESPONSE ANALYSIS ===');
        console.log('Type of result:', typeof result);
        console.log('Is array:', Array.isArray(result));
        console.log('Result:', result);
        console.log('Result stringified:', JSON.stringify(result, null, 2));
        
        // Check if result is an object with potential array properties
        if (result && typeof result === 'object' && !Array.isArray(result)) {
          console.log('Result is object, checking properties...');
          console.log('Object keys:', Object.keys(result));
          
          // Common API response patterns
          if (result.data && Array.isArray(result.data)) {
            console.log('Found goals in result.data:', result.data);
            return result.data;
          }
          
          if (result.goals && Array.isArray(result.goals)) {
            console.log('Found goals in result.goals:', result.goals);
            return result.goals;
          }
          
          if (result.results && Array.isArray(result.results)) {
            console.log('Found goals in result.results:', result.results);
            return result.results;
          }
          
          // Check for any array property
          for (const [key, value] of Object.entries(result)) {
            if (Array.isArray(value)) {
              console.log(`Found array in result.${key}:`, value);
              return value;
            }
          }
          
          console.log('No array found in object properties, returning empty array');
          return [];
        }
        
        if (Array.isArray(result)) {
          console.log('Result is already an array:', result);
          return result;
        }
        
        console.log('=== GOALS DEBUG END ===');
        console.log('Falling back to empty array');
        return [];
      } catch (error) {
        console.error('=== GOALS API ERROR ===');
        console.error('Error details:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        return [];
      }
    },
    enabled: !!matchId && !isNaN(matchId),
    refetchInterval: 2000,
    staleTime: 0
  });

  // Fetch cards for this match
  const { data: cards = [] } = useQuery({
    queryKey: ['match-cards', matchId],
    queryFn: () => apiClient.get(api.public.getCardsByMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId)
  });

  // Fetch players for this match
  const { data: matchPlayers } = useQuery({
    queryKey: ['match-players', matchId],
    queryFn: () => apiClient.get(api.admin.getPlayersByMatch(matchId)),
    enabled: !!matchId && !isNaN(matchId)
  });

  // Add goal mutation with immediate refetch and cache invalidation
  const addGoalMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addGoal(), data),
    onSuccess: async () => {
      console.log('Goal added successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['match-goals', matchId] });
      // Immediately refetch goals
      await refetchGoals();
      // Also invalidate all related queries
      queryClient.invalidateQueries({ queryKey: ['match-goals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Goal added successfully" });
      setGoalForm({ player_id: '', goal_minute: '' });
    },
    onError: (error) => {
      console.error('Error adding goal:', error);
      toast({ title: "Error adding goal", variant: "destructive" });
    }
  });

  // Add card mutation
  const addCardMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addCard(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-cards'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Card added successfully" });
      setCardForm({ player_id: '', card_type_id: '1', minute: '' });
    }
  });

  // Delete goal mutation with immediate refetch
  const deleteGoalMutation = useMutation({
    mutationFn: (goalId: number) => apiClient.delete(api.admin.deleteGoal(goalId)),
    onSuccess: async () => {
      console.log('Goal deleted successfully, refetching...');
      // Force remove from cache
      queryClient.removeQueries({ queryKey: ['match-goals', matchId] });
      // Immediately refetch goals
      await refetchGoals();
      queryClient.invalidateQueries({ queryKey: ['match-goals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Goal deleted successfully" });
    }
  });

  // Delete card mutation
  const deleteCardMutation = useMutation({
    mutationFn: (cardId: number) => apiClient.delete(api.admin.deleteCard(cardId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-cards'] });
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      toast({ title: "Card deleted successfully" });
    }
  });

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    console.log('Adding goal with data:', {
      match_id: matchId,
      player_id: parseInt(goalForm.player_id),
      goal_minute: parseInt(goalForm.goal_minute)
    });
    addGoalMutation.mutate({
      match_id: matchId,
      player_id: parseInt(goalForm.player_id),
      goal_minute: parseInt(goalForm.goal_minute)
    });
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchId) return;
    addCardMutation.mutate({
      match_id: matchId,
      player_id: parseInt(cardForm.player_id),
      card_type_id: parseInt(cardForm.card_type_id),
      minute: parseInt(cardForm.minute)
    });
  };

  // Force refresh goals function
  const forceRefreshGoals = async () => {
    console.log('Force refreshing goals...');
    queryClient.removeQueries({ queryKey: ['match-goals', matchId] });
    await refetchGoals();
  };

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

  console.log('=== RENDER DEBUG ===');
  console.log('Current goals data:', goals);
  console.log('Goals type:', typeof goals);
  console.log('Goals is array:', Array.isArray(goals));
  console.log('Goals length:', goals?.length);
  console.log('Goals stringified:', JSON.stringify(goals));

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Live Match Control</h1>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-xl">{match?.home_team_name} vs {match?.away_team_name}</span>
            <Badge className={match?.status === 'uživo' ? 'bg-red-500' : 'bg-green-500'}>
              {match?.status}
            </Badge>
            {match?.status === 'uživo' && match?.current_minute !== undefined && (
              <Badge className="bg-blue-500">
                <Clock className="w-3 h-3 mr-1" />
                {match.current_minute}'
              </Badge>
            )}
            <span className="text-gray-600">
              {new Date(match?.match_date).toLocaleDateString()} • {match?.match_time}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Current Minute Control */}
          {match?.status === 'uživo' && (
            <CurrentMinuteControl
              matchId={matchId}
              currentMinute={match?.current_minute || 0}
              duration={match?.duration || 40}
            />
          )}

          {/* Add Goal Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Add Goal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddGoal} className="space-y-4">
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
                  Add Goal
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
        </div>

        {/* Match Events */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Goals ({Array.isArray(goals) ? goals.length : 'not array'})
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
                <div className="text-xs bg-gray-100 p-2 rounded">
                  <strong>Debug Info:</strong><br/>
                  Type: {typeof goals}<br/>
                  Is Array: {Array.isArray(goals) ? 'Yes' : 'No'}<br/>
                  Length: {goals?.length || 'N/A'}<br/>
                  Raw: {JSON.stringify(goals)}
                </div>
                
                {goals && Array.isArray(goals) && goals.length > 0 ? (
                  goals.map((goal: any, index: number) => (
                    <div key={goal.goal_id || index} className="flex justify-between items-center p-3 bg-green-50 rounded">
                      <div>
                        <div className="font-medium">{goal.player_name || `${goal.first_name} ${goal.last_name}` || 'Unknown Player'}</div>
                        <div className="text-sm text-gray-600 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {goal.minute || goal.goal_minute || 'N/A'}'
                        </div>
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
                    <p className="text-xs text-gray-400 mt-2">
                      Data type: {typeof goals}, Array: {Array.isArray(goals) ? 'Yes' : 'No'}
                    </p>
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
                Cards ({cards.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cards.length > 0 ? (
                  cards.map((card: any) => (
                    <div key={card.card_id} className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                      <div>
                        <div className="font-medium">{card.player_name || `${card.first_name} ${card.last_name}`}</div>
                        <div className="text-sm text-gray-600 flex items-center gap-2">
                          <Clock className="w-3 h-3" />
                          {card.minute}'
                          <Badge className={card.card_type === 'Žuti' ? 'bg-yellow-500' : 'bg-red-500'}>
                            {card.card_type}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteCardMutation.mutate(card.card_id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center">No cards issued yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminLiveMatch;
