
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Player {
  player_id: number;
  first_name: string;
  last_name: string;
  birth_date: string;
  team_id?: number;
  team_name?: string;
}

interface PlayerFormData {
  first_name: string;
  last_name: string;
  birth_date: string;
  team_id?: number;
}

export const usePlayers = (teamId?: number) => {
  return useQuery({
    queryKey: ['players', teamId],
    queryFn: () => {
      const url = teamId ? `${api.public.getPlayers(teamId)}` : '/api/admin/players';
      return apiClient.get(url);
    },
  });
};

export const useAddPlayer = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: PlayerFormData) => apiClient.post('/api/admin/players', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Success",
        description: "Player added successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add player. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useUpdatePlayer = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: PlayerFormData }) =>
      apiClient.put(`/api/admin/players/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Success",
        description: "Player updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update player. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useDeletePlayer = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/admin/players/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Success",
        description: "Player deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete player. Please try again.",
        variant: "destructive",
      });
    },
  });
};
