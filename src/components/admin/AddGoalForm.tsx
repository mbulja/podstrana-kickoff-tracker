
import React, { useState } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface AddGoalFormProps {
  matchId: number;
  onSuccess?: () => void;
}

const AddGoalForm: React.FC<AddGoalFormProps> = ({ matchId, onSuccess }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [minute, setMinute] = useState('');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [isOwnGoal, setIsOwnGoal] = useState(false);

  // Fetch players for the match
  const { data: players = [] } = useQuery({
    queryKey: ['match-players', matchId],
    queryFn: () => apiClient.get(api.admin.getMatchPlayers(matchId))
  });

  // Fetch match details to get teams
  const { data: matchDetails } = useQuery({
    queryKey: ['admin-match-details', matchId],
    queryFn: () => apiClient.get(api.admin.getMatchDetails(matchId))
  });

  // Fetch team 1 players with dummy players (for autogols)
  const { data: team1Players = [] } = useQuery({
    queryKey: ['team1-players-admin', matchDetails?.team1_id],
    queryFn: () => apiClient.get(api.admin.getPlayersByTeamAdmin(matchDetails?.team1_id)),
    enabled: !!matchDetails?.team1_id
  });

  // Fetch team 2 players with dummy players (for autogols)
  const { data: team2Players = [] } = useQuery({
    queryKey: ['team2-players-admin', matchDetails?.team2_id],
    queryFn: () => apiClient.get(api.admin.getPlayersByTeamAdmin(matchDetails?.team2_id)),
    enabled: !!matchDetails?.team2_id
  });

  const addGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      console.log('Adding goal with data:', goalData);
      return apiClient.post(api.admin.addGoal(), goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-match-details'] });
      queryClient.invalidateQueries({ queryKey: ['admin-goals'] });
      toast({
        title: "Success",
        description: "Goal added successfully"
      });
      // Reset form
      setMinute('');
      setSelectedPlayerId('');
      setSelectedTeamId('');
      setIsOwnGoal(false);
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Add goal error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to add goal",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!minute) {
      toast({
        title: "Error",
        description: "Minute is required",
        variant: "destructive"
      });
      return;
    }

    const goalData = {
      match_id: matchId,
      minute: parseInt(minute),
      is_own_goal: isOwnGoal,
      player_id: selectedPlayerId ? parseInt(selectedPlayerId) : null,
      team_id: null // We don't need team_id anymore since we use dummy players
    };

    console.log('Submitting goal data:', goalData);
    addGoalMutation.mutate(goalData);
  };

  // Get unique teams from players
  const teams = matchDetails?.teams || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="minute">Minute</Label>
        <Input
          id="minute"
          type="number"
          min="1"
          max="120"
          value={minute}
          onChange={(e) => setMinute(e.target.value)}
          placeholder="Enter minute"
          required
        />
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_own_goal"
          checked={isOwnGoal}
          onCheckedChange={(checked) => setIsOwnGoal(checked as boolean)}
        />
        <Label htmlFor="is_own_goal">Own Goal</Label>
      </div>

      {!isOwnGoal ? (
        <div>
          <Label htmlFor="player">Player</Label>
          <Select onValueChange={setSelectedPlayerId} value={selectedPlayerId}>
            <SelectTrigger>
              <SelectValue placeholder="Select player" />
            </SelectTrigger>
            <SelectContent>
              {players.map((player: any) => (
                <SelectItem key={player.player_id} value={player.player_id.toString()}>
                  {player.first_name} {player.last_name} ({player.team_name})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div>
          <Label htmlFor="player">Player (Autogol)</Label>
          <Select onValueChange={setSelectedPlayerId} value={selectedPlayerId}>
            <SelectTrigger>
              <SelectValue placeholder="Select player who scored own goal" />
            </SelectTrigger>
            <SelectContent>
              {/* Show dummy players from both teams for autogol selection */}
              {team1Players.filter((player: any) => player.is_dummy_player).map((player: any) => (
                <SelectItem key={player.player_id} value={player.player_id.toString()}>
                  {player.first_name} {player.last_name} (Autogol)
                </SelectItem>
              ))}
              {team2Players.filter((player: any) => player.is_dummy_player).map((player: any) => (
                <SelectItem key={player.player_id} value={player.player_id.toString()}>
                  {player.first_name} {player.last_name} (Autogol)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Button 
        type="submit" 
        disabled={addGoalMutation.isPending}
        className="w-full"
      >
        {addGoalMutation.isPending ? 'Adding Goal...' : 'Add Goal'}
      </Button>
    </form>
  );
};

export default AddGoalForm;
