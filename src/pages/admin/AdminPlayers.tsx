
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import SearchableSelect from '@/components/admin/SearchableSelect';
import { Plus, User, Trash2, Pencil } from 'lucide-react';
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
  const [newPlayer, setNewPlayer] = useState({ first_name: '', last_name: '', birth_date: '', team_id: selectedTeam });

  // Edit state
  const [editingPlayer, setEditingPlayer] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', birth_date: '' });

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) navigate('/admin/login');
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
      const url = `${api.admin.getPlayersByTeam(parseInt(selectedTeam))}${activeYear ? `?year=${activeYear}` : ''}`;
      return apiClient.get(url);
    },
    enabled: !!selectedTeam
  });

  const addPlayerMutation = useMutation({
    mutationFn: (data: any) => apiClient.post(api.admin.addPlayer(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({ title: 'Igrač dodan.' });
      setShowAddForm(false);
      setNewPlayer({ first_name: '', last_name: '', birth_date: '', team_id: selectedTeam });
    },
    onError: (error: any) => {
      toast({ title: 'Greška', description: error?.message || 'Nije moguće dodati igrača.', variant: 'destructive' });
    }
  });

  const updatePlayerMutation = useMutation({
    mutationFn: ({ playerId, data }: { playerId: number; data: any }) =>
      apiClient.put(api.admin.updatePlayer(playerId), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({ title: 'Igrač ažuriran.' });
      setEditingPlayer(null);
    },
    onError: () => {
      toast({ title: 'Greška', description: 'Nije moguće ažurirati igrača.', variant: 'destructive' });
    }
  });

  const deletePlayerMutation = useMutation({
    mutationFn: (playerId: number) => apiClient.delete(api.admin.deletePlayer(playerId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({ title: 'Igrač obrisan.' });
    },
    onError: () => {
      toast({ title: 'Greška', description: 'Nije moguće obrisati igrača.', variant: 'destructive' });
    }
  });

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) {
      toast({ title: 'Greška', description: 'Odaberi tim prvo.', variant: 'destructive' });
      return;
    }
    addPlayerMutation.mutate({ ...newPlayer, team_id: parseInt(selectedTeam), year: activeYear });
  };

  const openEdit = (player: any) => {
    setEditForm({
      first_name: player.first_name || '',
      last_name: player.last_name || '',
      birth_date: player.birth_date ? player.birth_date.split('T')[0] : '',
    });
    setEditingPlayer(player);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlayer) return;
    updatePlayerMutation.mutate({ playerId: editingPlayer.player_id, data: editForm });
  };

  const handleDeletePlayer = (playerId: number, playerName: string) => {
    if (window.confirm(`Jesi li siguran da želiš obrisati igrača ${playerName}? Ova radnja se ne može poništiti.`)) {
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
            <h1 className="text-3xl font-bold text-gray-900">Upravljanje igračima</h1>
            <p className="text-gray-600 mt-2">Dodaj, uredi ili ukloni igrače</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} disabled={!selectedTeam}>
            <Plus className="w-4 h-4 mr-2" />
            Dodaj igrača
          </Button>
        </div>

        {/* Team Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-2">
            <Label>Kategorija</Label>
            <Select value={selectedCategory} onValueChange={(value) => {
              setSelectedCategory(value);
              setSelectedTeam('');
            }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((cat: any) => (
                  <SelectItem key={cat.category_id} value={cat.category_id.toString()}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tim</Label>
            <SearchableSelect
              items={teams ?? []}
              value={selectedTeam ? parseInt(selectedTeam) : null}
              onSelect={(id) => setSelectedTeam(id.toString())}
              getId={(team: any) => team.team_id}
              getLabel={(team: any) => team.team_name}
              placeholder="Odaberi tim"
              searchPlaceholder="Pretraži timove..."
              emptyText="Nema timova."
            />
          </div>
        </div>

        {/* Add Player Form */}
        {showAddForm && selectedTeam && (
          <Card className="mb-6">
            <CardHeader><CardTitle>Novi igrač</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleAddPlayer} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Ime</Label>
                  <Input value={newPlayer.first_name} onChange={(e) => setNewPlayer(p => ({ ...p, first_name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Prezime</Label>
                  <Input value={newPlayer.last_name} onChange={(e) => setNewPlayer(p => ({ ...p, last_name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Datum rođenja</Label>
                  <Input type="date" value={newPlayer.birth_date} onChange={(e) => setNewPlayer(p => ({ ...p, birth_date: e.target.value }))} required />
                </div>
                <div className="flex items-end gap-2">
                  <Button type="submit" disabled={addPlayerMutation.isPending}>
                    {addPlayerMutation.isPending ? 'Dodavanje...' : 'Dodaj igrača'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>Odustani</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Players List */}
        {selectedTeam && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              <div className="col-span-full text-center">Učitavanje...</div>
            ) : players?.length > 0 ? (
              players.map((player: any) => (
                <Card key={player.player_id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <User className="w-8 h-8 text-gray-400" />
                        <div>
                          <h3 className="font-medium">{player.first_name} {player.last_name}</h3>
                          <p className="text-sm text-gray-500">
                            {player.birth_date ? new Date(player.birth_date).toLocaleDateString('hr-HR') : '—'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => openEdit(player)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeletePlayer(player.player_id, `${player.first_name} ${player.last_name}`)}
                          disabled={deletePlayerMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500">Nema igrača za ovaj tim.</div>
            )}
          </div>
        )}

        {!selectedTeam && (
          <div className="text-center text-gray-500 mt-8">Odaberi tim za prikaz igrača.</div>
        )}
      </div>

      {/* Edit player dialog */}
      <Dialog open={!!editingPlayer} onOpenChange={(open) => { if (!open) setEditingPlayer(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Uredi igrača</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Ime</Label>
              <Input
                value={editForm.first_name}
                onChange={(e) => setEditForm(p => ({ ...p, first_name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Prezime</Label>
              <Input
                value={editForm.last_name}
                onChange={(e) => setEditForm(p => ({ ...p, last_name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Datum rođenja</Label>
              <Input
                type="date"
                value={editForm.birth_date}
                onChange={(e) => setEditForm(p => ({ ...p, birth_date: e.target.value }))}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingPlayer(null)}>Odustani</Button>
              <Button type="submit" disabled={updatePlayerMutation.isPending}>
                {updatePlayerMutation.isPending ? 'Sprema...' : 'Spremi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPlayers;
