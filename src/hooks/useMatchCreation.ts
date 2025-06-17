
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api';
import { MatchFormData } from '@/types/match';

export const useMatchCreation = (onSuccess: () => void) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMatchMutation = useMutation({
    mutationFn: (data: MatchFormData) => {
      console.log('=== MATCH CREATION DEBUG ===');
      console.log('Form data received:', data);
      console.log('Duration value:', data.duration);
      console.log('Duration type:', typeof data.duration);
      
      const payload = {
        match_date: data.match_date,
        match_time: data.match_time,
        round_id: data.round_id,
        year: data.year,
        team1_id: data.team1_id,
        team2_id: data.team2_id,
        category_id: data.category_id,
        duration: data.duration
      };
      
      console.log('Final payload being sent:', payload);
      console.log('=== END MATCH CREATION DEBUG ===');
      
      return apiClient.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/match`, payload);
    },
    onSuccess: (data, variables) => {
      // Invalidate admin matches query
      queryClient.invalidateQueries({ queryKey: ['admin-matches'] });
      
      // Invalidate bracket queries for the specific category
      queryClient.invalidateQueries({ queryKey: ['bracket', variables.category_id] });
      
      // Also invalidate all bracket queries to be safe
      queryClient.invalidateQueries({ queryKey: ['bracket'] });
      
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
