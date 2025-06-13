
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';
import { MatchFormData } from '@/types/match';

export const useMatchCreation = (onSuccess: () => void) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMatchMutation = useMutation({
    mutationFn: (data: MatchFormData) => {
      console.log('Attempting to create match with endpoint:', `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/match`);
      return apiClient.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/match`, {
        match_date: data.match_date,
        match_time: data.match_time,
        round_id: data.round_id,
        year: data.year,
        team1_id: data.team1_id,
        team2_id: data.team2_id,
        category_id: data.category_id,
        duration: data.duration
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      toast({
        title: "Success",
        description: "Match created successfully"
      });
      onSuccess();
    },
    onError: (error) => {
      console.error('Create match error:', error);
      toast({
        title: "Error", 
        description: "Failed to create match. Please check if the backend endpoint is configured correctly.",
        variant: "destructive"
      });
    }
  });

  return createMatchMutation;
};
