
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Users, Save } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const AdminEditMatch = () => {
  const navigate = useNavigate();
  const { matchId } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlayers, setSelectedPlayers] = useState<{
    team1: number[];
    team2: number[];
  }>({ team1: [], team2: [] });

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Use admin endpoint to get match details
  const { data: match, isLoading: matchLoading } = useQuery({
    queryKey: ['admin-match', matchId],
    queryFn: () => apiClient.get(api.admin.getMatchDetails(parseInt(matchId!))),
    enabled: !!matchId
  });

  const { data: team1Players = [] } = useQuery({
    queryKey: ['players', match?.team1_id],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(match.team1_id)),
    enabled: !!match?.team1_id
  });

  const { data: team2Players = [] } = useQuery({
    queryKey: ['players', match?.team2_id],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(match.team2_id)),
    enabled: !!match?.team2_id
  });

  const { data: matchPlayers = [] } = useQuery({
    queryKey: ['match-players', matchId],
    queryFn: () => apiClient.get(api.admin.getPlayersByMatch(parseInt(matchId!))),
    enabled: !!matchId
  });

  useEffect(() => {
    if (matchPlayers.length > 0) {
      const team1Selected = matchPlayers
        .filter((mp: any) => mp.team_id === match?.team1_id)
        .map((mp: any) => mp.player_id);
      const team2Selected = matchPlayers
        .filter((mp: any) => mp.team_id === match?.team2_id)
        .map((mp: any) => mp.player_id);
      
      setSelectedPlayers({
        team1: team1Selected,
        team2: team2Selected
      });
    }
  }, [matchPlayers, match]);

  const addPlayerMutation = useMutation({
    mutationFn: (data: { match_id: number; player_id: number }) =>
      apiClient.post(api.admin.addPlayerToMatch(), data),
    onError: (error) => {
      console.error('Add player error:', error);
    }
  });

  const removePlayerMutation = useMutation({
    mutationFn: (matchPlayerId: number) =>
      apiClient.delete(api.admin.removePlayerFromMatch(matchPlayerId)),
    onError: (error) => {
      console.error('Remove player error:', error);
    }
  });

  const handlePlayerToggle = async (playerId: number, teamKey: 'team1' | 'team2', isSelected: boolean) => {
    const updatedSelected = { ...selectedPlayers };
    
    if (isSelected) {
      updatedSelected[teamKey] = [...updatedSelected[teamKey], playerId];
      await addPlayerMutation.mutateAsync({
        match_id: parseInt(matchId!),
        player_id: playerId
      });
    } else {
      updatedSelected[teamKey] = updatedSelected[teamKey].filter(id => id !== playerId);
      const matchPlayer = matchPlayers.find((mp: any) => mp.player_id === playerId);
      if (matchPlayer) {
        await removePlayerMutation.mutateAsync(matchPlayer.match_player_id);
      }
    }
    
    setSelectedPlayers(updatedSelected);
  };

  const handleSave = async () => {
    await queryClient.invalidateQueries({ queryKey: ['match-players', matchId] });
    toast({
      title: "Success",
      description: "Match players updated successfully"
    });
    navigate('/admin/matches');
  };

  if (matchLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading match details...</div>
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Match not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={() => navigate('/admin/matches')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Matches
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Match</h1>
            <p className="text-gray-600 mt-2">
              {match.teams?.join(' vs ') || 'Teams TBD'} • {new Date(match.match_date).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Match Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              Match Details
              <Badge variant="outline">{match.status}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium">Date:</span> {new Date(match.match_date).toLocaleDateString()}
              </div>
              <div>
                <span className="font-medium">Time:</span> {match.match_time}
              </div>
              <div>
                <span className="font-medium">Round:</span> {match.round_name}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Player Selection */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Team 1 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                {match.teams?.[0] || 'Team 1'} Players
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {team1Players.map((player: any) => (
                  <div key={player.player_id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`team1-${player.player_id}`}
                      checked={selectedPlayers.team1.includes(player.player_id)}
                      onCheckedChange={(checked) => 
                        handlePlayerToggle(player.player_id, 'team1', checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`team1-${player.player_id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {player.first_name} {player.last_name}
                    </label>
                  </div>
                ))}
                {team1Players.length === 0 && (
                  <p className="text-gray-500 text-sm">No players found for this team</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Team 2 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                {match.teams?.[1] || 'Team 2'} Players
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {team2Players.map((player: any) => (
                  <div key={player.player_id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`team2-${player.player_id}`}
                      checked={selectedPlayers.team2.includes(player.player_id)}
                      onCheckedChange={(checked) => 
                        handlePlayerToggle(player.player_id, 'team2', checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`team2-${player.player_id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {player.first_name} {player.last_name}
                    </label>
                  </div>
                ))}
                {team2Players.length === 0 && (
                  <p className="text-gray-500 text-sm">No players found for this team</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Selected Players Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">{match.teams?.[0] || 'Team 1'}</h4>
                <p className="text-sm text-gray-600">{selectedPlayers.team1.length} players selected</p>
              </div>
              <div>
                <h4 className="font-medium mb-2">{match.teams?.[1] || 'Team 2'}</h4>
                <p className="text-sm text-gray-600">{selectedPlayers.team2.length} players selected</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminEditMatch;
