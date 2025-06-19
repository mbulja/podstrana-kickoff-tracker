
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiClient, api } from '@/lib/api';
import { BracketMatch, SimpleBracketData } from '@/types/bracket';

export const useBracketManagement = (categoryId: number) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get bracket data with shorter stale time for more frequent updates
  const { data: bracketData, isLoading } = useQuery({
    queryKey: ['bracket', categoryId],
    queryFn: () => apiClient.get(api.admin.getBracket(categoryId)),
    staleTime: 30000, // Consider data stale after 30 seconds
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  // Save entire bracket - only bracket data, no real matches
  const saveBracketMutation = useMutation({
    mutationFn: (data: { bracket_name: string; bracket_data: BracketMatch[] }) => 
      apiClient.post(api.admin.saveBracket(), {
        category_id: categoryId,
        bracket_name: data.bracket_name,
        bracket_data: data.bracket_data,
        // Flag to indicate this is bracket-only data, not real matches
        bracket_only: true
      }),
    onSuccess: () => {
      // Invalidate ALL bracket queries (both admin and public) for immediate refresh
      queryClient.invalidateQueries({ queryKey: ['bracket'] });
      queryClient.invalidateQueries({ queryKey: ['bracket', categoryId] });
      
      // Also invalidate all categories to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      
      toast({ title: "Success", description: "Bracket visualization saved successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save bracket visualization", variant: "destructive" });
    }
  });

  // Update single match in bracket - local state only
  const updateMatchMutation = useMutation({
    mutationFn: (updatedMatch: BracketMatch) => 
      // Instead of calling API, just return the updated match for local state
      Promise.resolve(updatedMatch),
    onSuccess: () => {
      // Invalidate bracket queries for refresh
      queryClient.invalidateQueries({ queryKey: ['bracket', categoryId] });
      toast({ title: "Success", description: "Bracket match updated (display only)" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update bracket match", variant: "destructive" });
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
