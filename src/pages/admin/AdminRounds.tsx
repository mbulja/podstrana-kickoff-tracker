
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { api, apiClient } from '@/lib/api';
import AdminNavigation from '@/components/admin/AdminNavigation';
import RoundDialog from '@/components/admin/RoundDialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Round {
  round_id: number;
  round_name: string;
}

interface RoundFormData {
  round_name: string;
}

const AdminRounds = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRound, setEditingRound] = useState<Round | undefined>(undefined);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch rounds
  const { data: rounds = [], isLoading } = useQuery({
    queryKey: ['admin-rounds'],
    queryFn: () => apiClient.get(api.admin.getRounds()),
  });

  // Add round mutation
  const addRoundMutation = useMutation({
    mutationFn: (data: RoundFormData) => apiClient.post(api.admin.addRound(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rounds'] });
      toast({
        title: "Success",
        description: "Round added successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add round",
        variant: "destructive",
      });
    },
  });

  // Update round mutation
  const updateRoundMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: RoundFormData }) => 
      apiClient.put(api.admin.updateRound(id), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rounds'] });
      toast({
        title: "Success",
        description: "Round updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update round",
        variant: "destructive",
      });
    },
  });

  // Delete round mutation
  const deleteRoundMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(api.admin.deleteRound(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rounds'] });
      toast({
        title: "Success",
        description: "Round deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete round",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: RoundFormData) => {
    if (editingRound) {
      updateRoundMutation.mutate({ id: editingRound.round_id, data });
    } else {
      addRoundMutation.mutate(data);
    }
    setEditingRound(undefined);
  };

  const handleEdit = (round: Round) => {
    setEditingRound(round);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this round?')) {
      deleteRoundMutation.mutate(id);
    }
  };

  const handleAddNew = () => {
    setEditingRound(undefined);
    setIsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Rounds Management</h1>
                <p className="text-gray-600 mt-1">Manage tournament rounds</p>
              </div>
              <Button onClick={handleAddNew} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Round
              </Button>
            </div>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="text-lg text-gray-600">Loading rounds...</div>
              </div>
            ) : rounds.length === 0 ? (
              <div className="text-center py-12">
                <Circle className="w-16 h-16 mx-auto mb-4 opacity-50 text-gray-400" />
                <p className="text-lg text-gray-600">No rounds found</p>
                <p className="text-gray-500 mt-2">Add your first round to get started</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Round Name</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rounds.map((round: Round) => (
                    <TableRow key={round.round_id}>
                      <TableCell className="font-medium">{round.round_id}</TableCell>
                      <TableCell>{round.round_name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(round)}
                            className="flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3" />
                            Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(round.round_id)}
                            className="flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>

      <RoundDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSubmit}
        round={editingRound}
        isLoading={addRoundMutation.isPending || updateRoundMutation.isPending}
      />
    </div>
  );
};

export default AdminRounds;
