import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient, api } from '@/lib/api';

export interface Tournament {
  year: number;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
  logo_url: string | null;
  about_image_url: string | null;
}

interface TournamentSeasonContextType {
  selectedYear: number | null;
  setSelectedYear: (year: number) => void;
  tournaments: Tournament[];
  isLoading: boolean;
}

const TournamentSeasonContext = createContext<TournamentSeasonContextType>({
  selectedYear: null,
  setSelectedYear: () => {},
  tournaments: [],
  isLoading: false,
});

export const TournamentSeasonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ['tournaments'],
    queryFn: () => apiClient.get(api.public.getTournaments()),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (tournaments.length > 0 && selectedYear === null) {
      setSelectedYear(tournaments[0].year); // već sortirani DESC
    }
  }, [tournaments, selectedYear]);

  return (
    <TournamentSeasonContext.Provider value={{ selectedYear, setSelectedYear, tournaments, isLoading }}>
      {children}
    </TournamentSeasonContext.Provider>
  );
};

export const useTournamentSeason = () => useContext(TournamentSeasonContext);
