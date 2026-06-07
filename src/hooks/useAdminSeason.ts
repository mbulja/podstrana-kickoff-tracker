import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient, api } from '@/lib/api';

export interface Tournament {
  year: number;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
}

export const useAdminSeason = () => {
  const [activeYear, setActiveYear] = useState<number | null>(null);

  const { data: tournaments = [], isLoading, refetch } = useQuery<Tournament[]>({
    queryKey: ['admin-tournaments'],
    queryFn: () => apiClient.get(api.admin.getTournaments()),
    staleTime: 60 * 1000,
  });

  // Default: najnoviji turnir
  useEffect(() => {
    if (tournaments.length > 0 && activeYear === null) {
      setActiveYear(tournaments[0].year);
    }
  }, [tournaments, activeYear]);

  return {
    activeYear,
    setActiveYear,
    tournaments,
    isLoading,
    refetch,
  };
};
