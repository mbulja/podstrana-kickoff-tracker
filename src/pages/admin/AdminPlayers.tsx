
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit } from 'lucide-react';
import { format } from 'date-fns';
import AdminNavigation from '@/components/admin/AdminNavigation';
import PlayerDialog from '@/components/admin/PlayerDialog';
import { usePlayers, useAddPlayer, useUpdatePlayer } from '@/hooks/usePlayers';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';

const AdminPlayers = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);

  const { data: playersResponse = null, isLoading } = useQuery({
    queryKey: ['all-players'],
    queryFn: () => apiClient.get('/api/admin/players'),
  });

  const players = playersResponse?.data || [];

  const addPlayerMutation = useAddPlayer();
  const updatePlayerMutation = useUpdatePlayer();

  const handleAddPlayer = (data) => {
    addPlayerMutation.mutate(data);
  };

  const handleUpdatePlayer = (data) => {
    if (editingPlayer) {
      updatePlayerMutation.mutate({
        id: editingPlayer.player_id,
        data
      });
      setEditingPlayer(null);
    }
  };

  const openEditDialog = (player) => {
    setEditingPlayer(player);
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setEditingPlayer(null);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPlayer(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNavigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading players...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Players Management</h1>
          <Button onClick={openAddDialog} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Player
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Players</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Birth Date</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map((player) => {
                  const birthDate = new Date(player.birth_date);
                  const age = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
                  
                  return (
                    <TableRow key={player.player_id}>
                      <TableCell className="font-medium">
                        {player.first_name} {player.last_name}
                      </TableCell>
                      <TableCell>
                        {format(birthDate, 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell>{age} years</TableCell>
                      <TableCell>
                        {player.team_name ? (
                          <Badge variant="outline">{player.team_name}</Badge>
                        ) : (
                          <span className="text-gray-500">No team</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(player)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Player Dialog */}
      <PlayerDialog
        open={isDialogOpen}
        onClose={closeDialog}
        onSubmit={editingPlayer ? handleUpdatePlayer : handleAddPlayer}
        player={editingPlayer}
        isLoading={addPlayerMutation.isPending || updatePlayerMutation.isPending}
      />
    </div>
  );
};

export default AdminPlayers;
