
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

  // Get teams for this match
  const matchTeams = matchDetails ? [
    {
      team_id: matchDetails.home_team_id,
      team_name: matchDetails.home_team_name || matchDetails.teams?.[0] || 'Home Team'
    },
    {
      team_id: matchDetails.away_team_id,
      team_name: matchDetails.away_team_name || matchDetails.teams?.[1] || 'Away Team'
    }
  ] : [];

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
    
    console.log('=== DODAVANJE GOLA DEBUG ===');
    console.log('isOwnGoal:', isOwnGoal);
    console.log('selectedTeamId:', selectedTeamId);
    console.log('selectedPlayerId:', selectedPlayerId);
    console.log('minute:', minute);
    
    if (!minute) {
      toast({
        title: "Error",
        description: "Minute is required",
        variant: "destructive"
      });
      return;
    }

    if (isOwnGoal && !selectedTeamId) {
      console.log('ERROR: Autogol bez team_id');
      toast({
        title: "Error",
        description: "Team is required for own goal",
        variant: "destructive"
      });
      return;
    }

    if (!isOwnGoal && !selectedPlayerId) {
      console.log('ERROR: Regularni gol bez player_id');
      toast({
        title: "Error", 
        description: "Player is required for regular goal",
        variant: "destructive"
      });
      return;
    }

    const goalData = {
      match_id: matchId,
      minute: parseInt(minute),
      is_own_goal: isOwnGoal,
      player_id: isOwnGoal ? null : (selectedPlayerId ? parseInt(selectedPlayerId) : null),
      team_id: isOwnGoal ? (selectedTeamId ? parseInt(selectedTeamId) : null) : null
    };

    console.log('Submitting goal data:', goalData);
    addGoalMutation.mutate(goalData);
  };

  // Get unique teams from players
  const teams = matchTeams || [];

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
          <Label htmlFor="team">Tim (Autogol)</Label>
          <Select onValueChange={setSelectedTeamId} value={selectedTeamId}>
            <SelectTrigger>
              <SelectValue placeholder="Select team that scored own goal" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((team: any) => (
                <SelectItem key={team.team_id} value={team.team_id.toString()}>
                  AUTOGOL {team.team_name}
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
