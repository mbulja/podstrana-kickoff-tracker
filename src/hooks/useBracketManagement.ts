
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient, api } from '@/lib/api';
import { BracketMatch, SimpleBracketData } from '@/types/bracket';

export const useBracketManagement = (categoryId: number) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get bracket data
  const { data: bracketData, isLoading } = useQuery({
    queryKey: ['bracket', categoryId],
    queryFn: () => apiClient.get(api.admin.getBracket(categoryId)),
  });

  // Save entire bracket
  const saveBracketMutation = useMutation({
    mutationFn: (data: { bracket_name: string; bracket_data: BracketMatch[] }) => 
      apiClient.post(api.admin.saveBracket(), {
        category_id: categoryId,
        bracket_name: data.bracket_name,
        bracket_data: data.bracket_data
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bracket', categoryId] });
      toast({ title: "Success", description: "Bracket saved successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save bracket", variant: "destructive" });
    }
  });

  // Update single match in bracket
  const updateMatchMutation = useMutation({
    mutationFn: (updatedMatch: BracketMatch) => 
      apiClient.put(api.admin.updateBracketMatch(), {
        category_id: categoryId,
        match_data: updatedMatch
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bracket', categoryId] });
      toast({ title: "Success", description: "Match updated successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update match", variant: "destructive" });
    }
  });

  return {
    bracketData: bracketData?.bracket_data || [],
    isLoading,
    saveBracket: saveBracketMutation.mutate,
    updateMatch: updateMatchMutation.mutate,
    isSaving: saveBracketMutation.isPending || updateMatchMutation.isPending
  };
};
