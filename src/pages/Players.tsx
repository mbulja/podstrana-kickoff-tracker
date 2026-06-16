import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navigation from '../components/Navigation';
import SeasonSelector from '../components/SeasonSelector';
import { Users, Search, X, User, ChevronRight } from 'lucide-react';
import { api, apiClient } from '../lib/api';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const TEAL_BORDER = 'rgba(130,187,202,0.3)';

const AVATAR_COLORS = [
  { bg: 'rgba(130,187,202,0.18)', text: 'rgb(130,187,202)' },
  { bg: 'rgba(94,175,120,0.15)',  text: 'rgb(94,175,120)' },
  { bg: 'rgba(245,138,102,0.15)', text: 'rgb(245,138,102)' },
  { bg: 'rgba(99,102,241,0.12)',  text: 'rgb(99,102,241)' },
  { bg: 'rgba(234,179,8,0.15)',   text: 'rgb(161,125,0)' },
];

const avatarColors = (name: string) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
};

const initials = (first: string, last: string) =>
  `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase();

const Players = () => {
  const navigate = useNavigate();
  const { selectedYear } = useTournamentSeason();
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setActiveCategory(null);
  }, [selectedYear]);

  const isSearching = debouncedSearch.length >= 2;

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get(api.public.getCategories()),
    staleTime: 30 * 60 * 1000,
  });

  const { data: seasonPlayers = [], isLoading: isLoadingSeason } = useQuery({
    queryKey: ['playersBySeason', selectedYear, activeCategory],
    queryFn: () => apiClient.get(api.public.getPlayersBySeason(selectedYear, activeCategory ?? undefined)),
    enabled: !!selectedYear && !isSearching,
    staleTime: 5 * 60 * 1000,
  });

  const { data: searchResults = [], isLoading: isLoadingSearch } = useQuery({
    queryKey: ['playersSearchGlobal', debouncedSearch],
    queryFn: () => apiClient.get(api.public.searchPlayersGlobal(debouncedSearch)),
    enabled: isSearching,
    staleTime: 60 * 1000,
  });

  const players = (isSearching ? searchResults : seasonPlayers) as any[];
  const isLoading = isSearching ? isLoadingSearch : isLoadingSeason;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-4xl">

        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: TEAL_BG, border: `1.5px solid ${TEAL_BORDER}` }}
            >
              <Users className="w-5 h-5" style={{ color: TEAL }} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800">Igrači</h1>
              {!isSearching && !isLoading && (
                <p className="text-xs text-slate-400 font-medium">{players.length} igrača</p>
              )}
            </div>
          </div>
          {!isSearching && <SeasonSelector />}
        </div>

        {/* Search bar */}
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Pretraži igrače (sve sezone)..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent shadow-sm"
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category tabs — hidden when searching */}
        {!isSearching && (
          <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveCategory(null)}
              className="px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap border transition-colors"
              style={
                activeCategory === null
                  ? { background: TEAL, color: '#fff', borderColor: TEAL }
                  : { background: '#fff', color: '#475569', borderColor: '#e2e8f0' }
              }
            >
              SVI
            </button>
            {(categories as any[]).map((cat) => (
              <button
                key={cat.category_id}
                onClick={() => setActiveCategory(cat.category_id)}
                className="px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap border transition-colors"
                style={
                  activeCategory === cat.category_id
                    ? { background: TEAL, color: '#fff', borderColor: TEAL }
                    : { background: '#fff', color: '#475569', borderColor: '#e2e8f0' }
                }
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Search header */}
        {isSearching && (
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <span className="text-sm text-slate-500">
              Rezultati za{' '}
              <span className="font-semibold text-slate-700">"{debouncedSearch}"</span>
            </span>
            {!isLoadingSearch && players.length > 0 && (
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: TEAL_BG, color: TEAL }}
              >
                {players.length} igrača
              </span>
            )}
          </div>
        )}

        {/* Player list */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3.5 animate-pulse">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 shrink-0" />
                  <div className="flex-1">
                    <div className="h-4 w-40 bg-slate-100 rounded mb-1.5" />
                    <div className="h-3 w-28 bg-slate-100 rounded" />
                  </div>
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                </div>
              ))}
            </div>
          ) : players.length === 0 ? (
            <div className="text-center py-14 text-slate-400">
              <User className="w-10 h-10 mx-auto mb-2 text-slate-200" />
              <p className="text-sm font-medium">
                {isSearching
                  ? 'Nema igrača za traženi pojam'
                  : `Nema prijavljenih igrača za sezonu ${selectedYear}`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {players.map((player: any) => {
                const fullName = `${player.first_name} ${player.last_name}`;
                const { bg, text: tc } = avatarColors(fullName);
                const ini = initials(player.first_name, player.last_name);

                return (
                  <div
                    key={`${player.player_id}-${player.team_name ?? ''}`}
                    className="flex items-center gap-3 px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors group"
                    onClick={() => navigate(`/players/${player.player_id}`)}
                  >
                    {/* Avatar */}
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 select-none"
                      style={{ background: bg, color: tc }}
                    >
                      {ini}
                    </div>

                    {/* Name + team */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 text-sm group-hover:text-[rgb(80,140,160)] transition-colors truncate">
                        {fullName}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {isSearching
                          ? (player.last_team_name ?? '—')
                          : (player.team_name ?? '—')}
                      </p>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSearching ? (
                        (player.years ?? []).slice(0, 3).map((y: number) => (
                          <span
                            key={y}
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: TEAL_BG, color: TEAL }}
                          >
                            {y}
                          </span>
                        ))
                      ) : (
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                          style={{ background: TEAL_BG, color: TEAL }}
                        >
                          {player.category_name}
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 transition-colors ml-0.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {!isSearching && !isLoading && players.length > 0 && (
          <p className="text-center text-xs text-slate-400 mt-4">
            Prikazani igrači za sezonu {selectedYear}. Koristite tražilicu za pregled svih sezona.
          </p>
        )}
      </div>
    </div>
  );
};

export default Players;
