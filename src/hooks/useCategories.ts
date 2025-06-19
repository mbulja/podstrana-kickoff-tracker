
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get(api.public.getCategories()),
    staleTime: 10 * 60 * 1000, // 10 minutes - categories don't change often
    gcTime: 30 * 60 * 1000, // 30 minutes cache
  });
};
