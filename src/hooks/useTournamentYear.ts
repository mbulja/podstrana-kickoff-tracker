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

export const useTournamentYear = () => {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ['tournaments'],
    queryFn: () => apiClient.get(api.public.getTournaments()),
    staleTime: 5 * 60 * 1000,
  });

  // Default: najnoviji turnir
  useEffect(() => {
    if (tournaments.length > 0 && selectedYear === null) {
      const latest = tournaments[0]; // već sortirani DESC po year
      setSelectedYear(latest.year);
    }
  }, [tournaments, selectedYear]);

  return {
    selectedYear,
    setSelectedYear,
    tournaments,
    isLoading,
  };
};
