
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
    staleTime: 0, // Always fetch fresh data
    refetchInterval: 5000, // Refetch every 5 seconds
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
      // Invalidate ALL bracket-related queries immediately
      queryClient.invalidateQueries({ queryKey: ['bracket'] });
      
      // Force refetch of this specific bracket on both admin and public APIs
      queryClient.refetchQueries({ queryKey: ['bracket', categoryId] });
      
      // Also clear any cached categories
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      
      toast({ title: "Success", description: "Bracket saved successfully - changes will appear on client side" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save bracket", variant: "destructive" });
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
