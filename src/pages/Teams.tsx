import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import SeasonSelector from '../components/SeasonSelector';
import { Users, Trophy, MapPin, Shield, Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const ORANGE = 'rgb(245,138,102)';

const Teams = () => {
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});

  const navigate = useNavigate();
  const { selectedYear } = useTournamentSeason();

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      const senioriCategory = categories.find((cat: any) =>
        cat.name.toLowerCase().includes('seniori') || cat.name.toLowerCase().includes('senior')
      );
      const defaultCategory = senioriCategory || categories[0];
      setActiveCategory(defaultCategory.category_id.toString());
    }
  }, [categories, activeCategory]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const isSearching = debouncedSearch.length >= 2;

  const handleCategoryChange = (id: string) => {
    setActiveCategory(id);
    setSearch('');
  };

  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useQuery({
    queryKey: ['teams', activeCategory, selectedYear],
    queryFn: () => {
      const url = `${api.public.getTeams(parseInt(activeCategory))}${selectedYear ? `&year=${selectedYear}` : ''}`;
      return apiClient.get(url);
    },
    enabled: !!activeCategory && !categoriesLoading && selectedYear !== null,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const { data: allPlayers = [] } = useQuery({
    queryKey: ['allPlayersForCategory', activeCategory],
    queryFn: async () => {
      if (!teams.length) return [];
      const playerPromises = teams.map((team: any) =>
        apiClient.get(api.public.getPlayersByTeam(team.team_id))
      );
      const playersArrays = await Promise.all(playerPromises);
      return playersArrays.flat();
    },
    enabled: !!activeCategory && teams.length > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const getTeamLabel = (count: number) => {
    const d = count % 10;
    return [2, 3, 4].includes(d) ? 'Ekipe' : 'Ekipa';
  };

  const getPlayerLabel = (count: number) => (count % 10 === 1 ? 'Igrač' : 'Igrača');

  const getImageUrl = (teamPhoto: string): string | null => {
    if (!teamPhoto) return null;
    if (teamPhoto.startsWith('http')) return teamPhoto;
    if (teamPhoto.startsWith('/lovable-uploads/') || teamPhoto.includes('lovable-uploads')) {
      return teamPhoto.startsWith('/') ? teamPhoto : `/${teamPhoto}`;
    }
    if (teamPhoto.startsWith('/')) {
      return `https://turnir-backend.onrender.com/uploads2${teamPhoto}`;
    }
    return `https://turnir-backend.onrender.com/uploads2/team-photos/${teamPhoto}`;
  };

  const handleImageError = (teamId: string) => {
    setImageErrors(prev => ({ ...prev, [teamId]: true }));
    setImageLoading(prev => ({ ...prev, [teamId]: false }));
  };

  const handleImageLoad = (teamId: string) => {
    setImageErrors(prev => ({ ...prev, [teamId]: false }));
    setImageLoading(prev => ({ ...prev, [teamId]: false }));
  };

  useEffect(() => {
    if (teams.length > 0) {
      teams.forEach((team: any) => {
        if (team.team_photo && !imageLoading[team.team_id]) {
          setImageLoading(prev => ({ ...prev, [team.team_id]: true }));
          const url = getImageUrl(team.team_photo);
          if (url) {
            const img = new Image();
            img.onload = () => setImageLoading(prev => ({ ...prev, [team.team_id]: false }));
            img.onerror = () => {
              setImageErrors(prev => ({ ...prev, [team.team_id]: true }));
              setImageLoading(prev => ({ ...prev, [team.team_id]: false }));
            };
            img.src = url;
          }
        }
      });
    }
  }, [teams]);

  const activeCategoryName = categories.find(
    (c: any) => c.category_id.toString() === activeCategory
  )?.name;

  const { data: globalTeams = [], isLoading: globalLoading } = useQuery({
    queryKey: ['teamsSearchGlobal', debouncedSearch],
    queryFn: () => apiClient.get(api.public.searchTeamsGlobal(debouncedSearch)),
    enabled: isSearching,
    staleTime: 60 * 1000,
  });

  const filteredTeams = (teams as any[]).filter((t: any) =>
    t.team_name.toLowerCase().includes(search.toLowerCase())
  );

  // ── Loading / no category guards ─────────────────────────────────────────────
  if (categoriesLoading || !activeCategory) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 text-center text-slate-500">
          Učitavanje...
        </div>
      </div>
    );
  }

  // ── Teams List ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-5xl">

        {/* Page header */}
        <div className="text-center mb-10">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: TEAL_BG, border: `2px solid rgba(130,187,202,0.3)` }}
          >
            <Users className="w-8 h-8" style={{ color: TEAL }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">Prijavljene ekipe</h1>
          <SeasonSelector />
        </div>

        {/* Search bar — always visible, above tabs */}
        <div className="relative mb-6 max-w-sm mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Pretraži ekipe (sve sezone)..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl border-2 border-slate-200 bg-white text-sm focus:outline-none focus:border-[rgb(130,187,202)] transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category tabs — hidden when searching */}
        {!isSearching && (
          <div className="flex justify-center mb-8">
            <div className="bg-white border-2 border-slate-200 p-1 rounded-xl flex gap-1 shadow-sm">
              {categories.map((category: any) => {
                const isActive = activeCategory === category.category_id.toString();
                return (
                  <button
                    key={category.category_id}
                    onClick={() => handleCategoryChange(category.category_id.toString())}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200"
                    style={
                      isActive
                        ? { background: TEAL, color: '#fff', boxShadow: '0 2px 8px rgba(130,187,202,0.4)' }
                        : { color: '#64748b' }
                    }
                  >
                    <Trophy className="w-4 h-4" />
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search mode header */}
        {isSearching && (
          <div className="mb-4 flex items-center gap-2 flex-wrap">
            <span className="text-sm text-slate-500">
              Rezultati za <span className="font-semibold text-slate-700">"{debouncedSearch}"</span>
            </span>
            {!globalLoading && (globalTeams as any[]).length > 0 && (
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: TEAL_BG, color: TEAL }}
              >
                {(globalTeams as any[]).length} ekipa
              </span>
            )}
          </div>
        )}

        {/* Teams list */}
        {isSearching ? (
          globalLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 rounded-2xl bg-white border-2 border-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (globalTeams as any[]).length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Shield className="w-12 h-12 mx-auto mb-3 text-slate-200" />
              <p>Nema ekipa za "{debouncedSearch}"</p>
              <button onClick={() => setSearch('')} className="mt-2 text-sm underline" style={{ color: TEAL }}>
                Obriši pretragu
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {(globalTeams as any[]).map((team: any) => {
                const photoUrl = team.latest_photo ? getImageUrl(team.latest_photo) : null;
                const hasMultipleNames = (team.all_names ?? []).filter((n: string) => n !== team.latest_name).length > 0;
                return (
                  <div
                    key={team.team_id}
                    className="group rounded-2xl border-2 border-slate-200 hover:border-[rgb(130,187,202)] bg-white hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                    onClick={() => navigate(`/teams/${team.team_id}`)}
                  >
                    <div className="flex items-center gap-4 p-4 sm:p-5">
                      <div className="w-14 h-14 rounded-xl border-2 border-slate-100 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center">
                        {photoUrl ? (
                          <img src={photoUrl} alt={team.latest_name} className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        ) : (
                          <Shield className="w-7 h-7 text-slate-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-800 leading-tight break-words group-hover:text-[rgb(80,140,160)] transition-colors">
                          {team.latest_name ?? team.base_name}
                        </h3>
                        {hasMultipleNames && (
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            Poznat i kao: {(team.all_names ?? []).filter((n: string) => n !== team.latest_name).join(', ')}
                          </p>
                        )}
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {(team.years ?? []).map((y: number) => (
                            <span key={y} className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: TEAL_BG, color: TEAL }}>
                              {y}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-110" style={{ background: TEAL_BG, color: TEAL }}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : teamsLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white border-2 border-slate-100 animate-pulse" />
            ))}
          </div>
        ) : teamsError ? (
          <div className="text-center py-12 text-red-500">Greška pri učitavanju ekipa.</div>
        ) : filteredTeams.length > 0 ? (
          <div className="space-y-3">
            {filteredTeams.map((team: any) => (
              <div
                key={team.team_id}
                className="group rounded-2xl border-2 border-slate-200 hover:border-[rgb(130,187,202)] bg-white hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => navigate(`/teams/${team.team_id}`)}
              >
                <div className="flex items-center gap-4 p-4 sm:p-5">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-slate-100 bg-slate-50 relative overflow-hidden shrink-0">
                    {imageLoading[team.team_id] && (
                      <div className="absolute inset-0 bg-slate-100 animate-pulse" />
                    )}
                    {team.team_photo && !imageErrors[team.team_id] ? (
                      <img
                        src={getImageUrl(team.team_photo) ?? ''}
                        alt={team.team_name}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoading[team.team_id] ? 'opacity-0' : 'opacity-100'}`}
                        onError={() => handleImageError(team.team_id)}
                        onLoad={() => handleImageLoad(team.team_id)}
                        style={{ display: imageLoading[team.team_id] ? 'none' : 'block', pointerEvents: 'none' }}
                      />
                    ) : (
                      !imageLoading[team.team_id] && (
                        <div className="w-full h-full flex items-center justify-center">
                          <Shield className="w-8 h-8 text-slate-300" />
                        </div>
                      )
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-800 leading-tight break-words group-hover:text-[rgb(80,140,160)] transition-colors">
                      {team.team_name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Podstrana
                    </p>
                  </div>
                  <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-110" style={{ background: TEAL_BG, color: TEAL }}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-400">
            <Shield className="w-12 h-12 mx-auto mb-3 text-slate-200" />
            <p>{search ? `Nema ekipa za "${search}"` : 'Nema ekipa za ovu kategoriju'}</p>
            {search && (
              <button onClick={() => setSearch('')} className="mt-2 text-sm underline" style={{ color: TEAL }}>
                Obriši pretragu
              </button>
            )}
          </div>
        )}

        {/* Category summary */}
        {teams.length > 0 && (
          <div className="mt-8 rounded-2xl border-2 border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="bg-slate-800 px-5 py-3">
              <span className="text-white font-bold text-sm">{activeCategoryName} — statistike kategorije</span>
            </div>
            <div className="grid grid-cols-2 divide-x divide-slate-100 py-6">
              <div className="text-center">
                <div className="text-4xl font-black mb-1" style={{ color: TEAL }}>{teams.length}</div>
                <div className="text-slate-500 text-sm">{getTeamLabel(teams.length)}</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-black mb-1" style={{ color: ORANGE }}>{allPlayers.length}</div>
                <div className="text-slate-500 text-sm">{getPlayerLabel(allPlayers.length)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Teams;
