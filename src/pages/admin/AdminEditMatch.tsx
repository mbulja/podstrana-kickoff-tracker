
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, Save, AlertCircle } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const AdminEditMatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlayers, setSelectedPlayers] = useState<number[]>([]);
  const [team1Id, setTeam1Id] = useState<number | null>(null);
  const [team2Id, setTeam2Id] = useState<number | null>(null);

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  // Fetch all matches and find the specific match
  const { data: allMatches, isLoading: matchesLoading } = useQuery({
    queryKey: ['admin-matches'],
    queryFn: () => {
      console.log('Fetching all admin matches');
      return apiClient.get(api.admin.getAllMatches());
    }
  });

  // Find the specific match from the list
  const match = allMatches?.find((m: any) => m.match_id === Number(id));

  // Fetch all teams from all categories to ensure we find the teams
  const { data: allTeams, isLoading: teamsLoading } = useQuery({
    queryKey: ['all-teams-for-match'],
    queryFn: async () => {
      console.log('Fetching teams for match editing');
      // Try to get teams from multiple categories
      const categoryPromises = [1, 2, 3, 4, 5].map(categoryId => 
        apiClient.get(api.public.getTeams(categoryId)).catch(() => [])
      );
      const results = await Promise.all(categoryPromises);
      const allTeams = results.flat();
      console.log('All teams found:', allTeams);
      return allTeams;
    },
    enabled: !!match
  });

  // Fetch players already in the match
  const { data: matchPlayers, isLoading: matchPlayersLoading } = useQuery({
    queryKey: ['match-players', id],
    queryFn: () => {
      console.log('Fetching match players for match ID:', id);
      return apiClient.get(api.admin.getPlayersByMatch(Number(id)));
    },
    enabled: !!id
  });

  // Fetch players for team 1
  const { data: team1Players, isLoading: team1PlayersLoading } = useQuery({
    queryKey: ['team-players', team1Id],
    queryFn: () => {
      console.log('Fetching team 1 players for team ID:', team1Id);
      return apiClient.get(api.public.getPlayersByTeam(team1Id!));
    },
    enabled: !!team1Id
  });

  // Fetch players for team 2
  const { data: team2Players, isLoading: team2PlayersLoading } = useQuery({
    queryKey: ['team-players', team2Id],
    queryFn: () => {
      console.log('Fetching team 2 players for team ID:', team2Id);
      return apiClient.get(api.public.getPlayersByTeam(team2Id!));
    },
    enabled: !!team2Id
  });

  // Update team IDs when we have match and teams data
  useEffect(() => {
    if (match && allTeams && match.teams) {
      console.log('Match teams:', match.teams);
      console.log('All teams available:', allTeams);
      
      const team1Name = match.teams[0];
      const team2Name = match.teams[1];
      
      // Try exact match first
      let team1 = allTeams.find((t: any) => t.team_name === team1Name);
      let team2 = allTeams.find((t: any) => t.team_name === team2Name);
      
      // If exact match fails, try case-insensitive match
      if (!team1) {
        team1 = allTeams.find((t: any) => 
          t.team_name.toLowerCase() === team1Name.toLowerCase()
        );
      }
      if (!team2) {
        team2 = allTeams.find((t: any) => 
          t.team_name.toLowerCase() === team2Name.toLowerCase()
        );
      }
      
      // If still no match, try partial match
      if (!team1) {
        team1 = allTeams.find((t: any) => 
          t.team_name.includes(team1Name) || team1Name.includes(t.team_name)
        );
      }
      if (!team2) {
        team2 = allTeams.find((t: any) => 
          t.team_name.includes(team2Name) || team2Name.includes(t.team_name)
        );
      }
      
      if (team1) {
        console.log('Found team 1:', team1);
        setTeam1Id(team1.team_id);
      } else {
        console.log('Could not find team 1:', team1Name);
      }
      
      if (team2) {
        console.log('Found team 2:', team2);
        setTeam2Id(team2.team_id);
      } else {
        console.log('Could not find team 2:', team2Name);
      }
    }
  }, [match, allTeams]);

  // Update selected players when match players data loads
  useEffect(() => {
    if (matchPlayers) {
      const playerIds = matchPlayers.map((mp: any) => mp.player_id);
      console.log('Setting selected players:', playerIds);
      setSelectedPlayers(playerIds);
    }
  }, [matchPlayers]);

  const addPlayerMutation = useMutation({
    mutationFn: ({ matchId, playerId }: { matchId: number, playerId: number }) => {
      console.log('Adding player to match:', { matchId, playerId });
      return apiClient.post(api.admin.addPlayerToMatch(), { match_id: matchId, player_id: playerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-players', id] });
      toast({
        title: "Success",
        description: "Player added to match"
      });
    },
    onError: (error) => {
      console.error('Error adding player:', error);
      toast({
        title: "Error",
        description: "Failed to add player to match",
        variant: "destructive"
      });
    }
  });

  const removePlayerMutation = useMutation({
    mutationFn: (matchPlayerId: number) => {
      console.log('Removing player from match:', matchPlayerId);
      return apiClient.delete(api.admin.removePlayerFromMatch(matchPlayerId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-players', id] });
      toast({
        title: "Success",
        description: "Player removed from match"
      });
    },
    onError: (error) => {
      console.error('Error removing player:', error);
      toast({
        title: "Error",
        description: "Failed to remove player from match",
        variant: "destructive"
      });
    }
  });

  const handlePlayerToggle = (playerId: number, checked: boolean) => {
    if (checked) {
      // Add player to match
      addPlayerMutation.mutate({ matchId: Number(id), playerId });
      setSelectedPlayers(prev => [...prev, playerId]);
    } else {
      // Remove player from match
      const matchPlayer = matchPlayers?.find((mp: any) => mp.player_id === playerId);
      if (matchPlayer) {
        removePlayerMutation.mutate(matchPlayer.match_player_id);
        setSelectedPlayers(prev => prev.filter(pid => pid !== playerId));
      }
    }
  };

  const handleSaveAndClose = () => {
    toast({
      title: "Success",
      description: "Match players updated successfully"
    });
    navigate('/admin/matches');
  };

  if (matchesLoading || matchPlayersLoading || teamsLoading) {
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
          <div className="text-center">
            <p>Match not found</p>
            <Button 
              onClick={() => navigate('/admin/matches')} 
              className="mt-4"
            >
              Back to Matches
            </Button>
          </div>
        </div>
      </div>
    );
  }

  console.log('Current state:', {
    match,
    team1Id,
    team2Id,
    team1Players,
    team2Players,
    matchPlayers,
    selectedPlayers
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center mb-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/matches')}
            className="mr-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Matches
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Match Players</h1>
            <p className="text-gray-600 mt-2">
              {match.teams?.join(' vs ') || 'Teams TBD'} • {new Date(match.match_date).toLocaleDateString()} • {match.match_time}
            </p>
          </div>
        </div>

        {/* Team lookup issues warning */}
        {(!team1Id || !team2Id) && (
          <Card className="mb-6 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-medium text-orange-800">Team Lookup Issue</p>
                  <p className="text-sm text-orange-700">
                    Could not find teams in database: 
                    {!team1Id && ` "${match.teams?.[0]}"`}
                    {!team1Id && !team2Id && " and"}
                    {!team2Id && ` "${match.teams?.[1]}"`}
                  </p>
                  <p className="text-xs text-orange-600 mt-1">
                    Available teams: {allTeams?.map((t: any) => t.team_name).join(', ')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Team 1 Players */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                {match.teams?.[0] || 'Team 1'} Players
                {team1PlayersLoading && <span className="ml-2 text-sm text-gray-500">(Loading...)</span>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {team1Players?.map((player: any) => (
                  <div key={player.player_id} className="flex items-center space-x-3">
                    <Checkbox
                      checked={selectedPlayers.includes(player.player_id)}
                      onCheckedChange={(checked) => 
                        handlePlayerToggle(player.player_id, checked as boolean)
                      }
                      disabled={addPlayerMutation.isPending || removePlayerMutation.isPending}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{player.full_name || `${player.first_name} ${player.last_name}`}</p>
                      <p className="text-sm text-gray-500">#{player.jersey_number || 'N/A'} • {player.position || 'N/A'}</p>
                    </div>
                  </div>
                ))}
                {!team1Players?.length && !team1PlayersLoading && (
                  <p className="text-gray-500 text-center py-4">
                    {team1Id ? 'No players found for this team' : 'Team not found in database'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Team 2 Players */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                {match.teams?.[1] || 'Team 2'} Players
                {team2PlayersLoading && <span className="ml-2 text-sm text-gray-500">(Loading...)</span>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {team2Players?.map((player: any) => (
                  <div key={player.player_id} className="flex items-center space-x-3">
                    <Checkbox
                      checked={selectedPlayers.includes(player.player_id)}
                      onCheckedChange={(checked) => 
                        handlePlayerToggle(player.player_id, checked as boolean)
                      }
                      disabled={addPlayerMutation.isPending || removePlayerMutation.isPending}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{player.full_name || `${player.first_name} ${player.last_name}`}</p>
                      <p className="text-sm text-gray-500">#{player.jersey_number || 'N/A'} • {player.position || 'N/A'}</p>
                    </div>
                  </div>
                ))}
                {!team2Players?.length && !team2PlayersLoading && (
                  <p className="text-gray-500 text-center py-4">
                    {team2Id ? 'No players found for this team' : 'Team not found in database'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Selected Players Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="outline" className="mr-2">
                  {selectedPlayers.length} players selected
                </Badge>
                <span className="text-sm text-gray-600">
                  Players selected to participate in this match
                </span>
              </div>
              <Button onClick={handleSaveAndClose}>
                <Save className="w-4 h-4 mr-2" />
                Save & Close
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminEditMatch;
