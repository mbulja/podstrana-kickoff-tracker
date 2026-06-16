
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, User, Trash2 } from 'lucide-react';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';
import { useAdminSeason } from '@/hooks/useAdminSeason';
import AdminSeasonBanner from '@/components/admin/AdminSeasonBanner';

const AdminPlayers = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeYear, setActiveYear, tournaments } = useAdminSeason();

  const [selectedTeam, setSelectedTeam] = useState(location.state?.teamId?.toString() || '');
  const [selectedCategory, setSelectedCategory] = useState('1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPlayer, setNewPlayer] = useState({
    first_name: '',
    last_name: '',
    birth_date: '',
    team_id: selectedTeam
  });

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const { data: categories = [] } = useCategories();

  const { data: teams } = useQuery({
    queryKey: ['teams', selectedCategory, activeYear],
    queryFn: () => {
      const url = `${api.public.getTeams(parseInt(selectedCategory))}${activeYear ? `&year=${activeYear}` : ''}`;
      return apiClient.get(url);
    }
  });

  const { data: players, isLoading } = useQuery({
    queryKey: ['players', selectedTeam, activeYear],
    queryFn: () => {
      if (!selectedTeam) return Promise.resolve([]);
      const url = `${api.admin.getPlayersByTeam(parseInt(selectedTeam))}${activeYear ? `?year=${activeYear}` : ''}`; // eslint-disable-line
      return apiClient.get(url);
    },
    enabled: !!selectedTeam
  });

  const addPlayerMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addPlayer(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Success",
        description: "Player added successfully"
      });
      setShowAddForm(false);
      setNewPlayer({
        first_name: '',
        last_name: '',
        birth_date: '',
        team_id: selectedTeam
      });
    },
    onError: (error: any) => {
      toast({
        title: "Greška",
        description: error?.message || "Nije moguće dodati igrača",
        variant: "destructive"
      });
    }
  });

  const deletePlayerMutation = useMutation({
    mutationFn: (playerId: number) => apiClient.delete(api.admin.deletePlayer(playerId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Success",
        description: "Player deleted successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete player",
        variant: "destructive"
      });
    }
  });

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) {
      toast({
        title: "Error",
        description: "Please select a team first",
        variant: "destructive"
      });
      return;
    }
    
    addPlayerMutation.mutate({
      ...newPlayer,
      team_id: parseInt(selectedTeam),
      year: activeYear
    });
  };

  const handleDeletePlayer = (playerId: number, playerName: string) => {
    if (window.confirm(`Are you sure you want to delete ${playerName}? This action cannot be undone.`)) {
      deletePlayerMutation.mutate(playerId);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <AdminSeasonBanner activeYear={activeYear} tournaments={tournaments} onYearChange={setActiveYear} />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Player Management</h1>
            <p className="text-gray-600 mt-2">Manage players and their team assignments</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} disabled={!selectedTeam}>
            <Plus className="w-4 h-4 mr-2" />
            Add Player
          </Button>
        </div>

        {/* Team Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={selectedCategory} onValueChange={(value) => {
              setSelectedCategory(value);
              setSelectedTeam('');
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.category_id} value={cat.category_id.toString()}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="team">Team</Label>
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger>
                <SelectValue placeholder="Select a team" />
              </SelectTrigger>
              <SelectContent>
                {teams?.map((team: any) => (
                  <SelectItem key={team.team_id} value={team.team_id.toString()}>
                    {team.team_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Add Player Form */}
        {showAddForm && selectedTeam && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add New Player</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddPlayer} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    value={newPlayer.first_name}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, first_name: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    value={newPlayer.last_name}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, last_name: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="birth_date">Birth Date</Label>
                  <Input
                    id="birth_date"
                    type="date"
                    value={newPlayer.birth_date}
                    onChange={(e) => setNewPlayer(prev => ({ ...prev, birth_date: e.target.value }))}
                    required
                  />
                </div>
                
                <div className="flex items-end gap-2">
                  <Button type="submit" disabled={addPlayerMutation.isPending}>
                    {addPlayerMutation.isPending ? 'Adding...' : 'Add Player'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Players List */}
        {selectedTeam && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              <div className="col-span-full text-center">Loading players...</div>
            ) : players?.length > 0 ? (
              players.map((player: any) => (
                <Card key={player.player_id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <User className="w-8 h-8 text-gray-500" />
                        <div>
                          <h3 className="font-medium">{player.first_name} {player.last_name}</h3>
                          <p className="text-sm text-gray-600">
                            Born: {new Date(player.birth_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeletePlayer(player.player_id, `${player.first_name} ${player.last_name}`)}
                        disabled={deletePlayerMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500">
                No players found for this team
              </div>
            )}
          </div>
        )}

        {!selectedTeam && (
          <div className="text-center text-gray-500 mt-8">
            Please select a team to view and manage players
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPlayers;
