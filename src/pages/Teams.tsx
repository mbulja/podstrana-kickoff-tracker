import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import { Users, Trophy, Target, Calendar, ArrowLeft, MapPin, Star, Shield } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const ORANGE = 'rgb(245,138,102)';
const ORANGE_BG = 'rgba(245,138,102,0.12)';

const Teams = () => {
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [selectedTeam, setSelectedTeam] = useState<any>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});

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

  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getTeamStatistics(selectedTeam.team_id)),
    enabled: !!selectedTeam,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['players', selectedTeam?.team_id],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(selectedTeam.team_id)),
    enabled: !!selectedTeam,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const getTeamLabel = (count: number) => {
    const d = count % 10;
    return [2, 3, 4].includes(d) ? 'Ekipe' : 'Ekipa';
  };

  const getPlayerLabel = (count: number) => (count % 10 === 1 ? 'Igrač' : 'Igrača');

  const getImageUrl = (teamPhoto: string) => {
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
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

  const filteredPlayers = players.filter((p: any) => p.first_name !== 'Autogol');

  // ── Team Detail View ─────────────────────────────────────────────────────────
  const TeamDetails = () => (
    <div className="space-y-5">

      {/* ── Photo + Info card ── */}
      <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
        {/* Header bar */}
        <div className="bg-slate-800 px-5 py-3 flex justify-between items-center">
          <span
            className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ background: TEAL_BG, color: TEAL, border: `1px solid ${TEAL}` }}
          >
            {activeCategoryName}
          </span>
          <div className="flex items-center gap-1.5 text-white/60 text-xs">
            <MapPin className="w-3 h-3" />
            Podstrana, Hrvatska
          </div>
        </div>

        <div className="grid md:grid-cols-2">
          {/* Photo */}
          <div className="relative h-64 md:h-auto min-h-[260px] bg-slate-100">
            {imageLoading[selectedTeam.team_id] && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-100 animate-pulse">
                <Users className="w-12 h-12 text-slate-300" />
              </div>
            )}
            {selectedTeam.team_photo && !imageErrors[selectedTeam.team_id] ? (
              <img
                src={getImageUrl(selectedTeam.team_photo)}
                alt={selectedTeam.team_name}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  imageLoading[selectedTeam.team_id] ? 'opacity-0' : 'opacity-100'
                }`}
                onError={() => handleImageError(selectedTeam.team_id)}
                onLoad={() => handleImageLoad(selectedTeam.team_id)}
                style={{ display: imageLoading[selectedTeam.team_id] ? 'none' : 'block' }}
              />
            ) : (
              !imageLoading[selectedTeam.team_id] && (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-slate-400">
                    <Shield className="w-16 h-16 mx-auto mb-2" />
                    <p className="text-sm">Nema fotografije</p>
                  </div>
                </div>
              )
            )}
          </div>

          {/* Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-tight mb-6 break-words">
              {selectedTeam.team_name}
            </h2>

            {statsLoading ? (
              <div className="space-y-3 animate-pulse">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {/* Average age */}
                <div
                  className="rounded-xl p-4 text-center border"
                  style={{ background: TEAL_BG, borderColor: `rgba(130,187,202,0.3)` }}
                >
                  <div className="text-2xl sm:text-3xl font-black mb-1" style={{ color: TEAL }}>
                    {teamStats?.average_age ? Math.round(teamStats.average_age) : '—'}
                  </div>
                  <div className="text-xs text-slate-500 font-medium leading-tight">Prosjek dobi</div>
                </div>

                {/* Goals scored */}
                <div
                  className="rounded-xl p-4 text-center border"
                  style={{ background: ORANGE_BG, borderColor: `rgba(245,138,102,0.3)` }}
                >
                  <div className="text-2xl sm:text-3xl font-black mb-1" style={{ color: ORANGE }}>
                    {teamStats?.goals_scored ?? 0}
                  </div>
                  <div className="text-xs text-slate-500 font-medium leading-tight">Postignuti golovi</div>
                </div>

                {/* Goals conceded */}
                <div className="rounded-xl p-4 text-center border border-slate-200 bg-slate-50">
                  <div className="text-2xl sm:text-3xl font-black text-slate-700 mb-1">
                    {teamStats?.goals_conceded ?? 0}
                  </div>
                  <div className="text-xs text-slate-500 font-medium leading-tight">Primljeni golovi</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Players ── */}
      <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
        {/* Header */}
        <div className="bg-slate-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-white/70" />
            <span className="text-white font-bold text-sm">Igrači ekipe</span>
          </div>
          {!playersLoading && filteredPlayers.length > 0 && (
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: TEAL_BG, color: TEAL }}
            >
              {filteredPlayers.length} {getPlayerLabel(filteredPlayers.length)}
            </span>
          )}
        </div>

        <div className="p-5">
          {playersLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-slate-100" />
              ))}
            </div>
          ) : filteredPlayers.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPlayers.map((player: any, idx: number) => (
                <div
                  key={player.player_id}
                  className="flex items-center gap-3 p-3 rounded-xl border-2 border-slate-100 hover:border-slate-200 transition-colors bg-white"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                    style={{ background: idx % 2 === 0 ? TEAL_BG : ORANGE_BG, color: idx % 2 === 0 ? TEAL : ORANGE }}
                  >
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 text-sm leading-tight truncate">
                      {player.first_name} {player.last_name}
                    </p>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3" />
                      {formatDate(player.birth_date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400">
              <Users className="w-10 h-10 mx-auto mb-2" />
              <p className="text-sm">Nema igrača za ovu ekipu</p>
            </div>
          )}
        </div>
      </div>
    </div>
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

  // ── Team Detail Page ──────────────────────────────────────────────────────────
  if (selectedTeam) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <button
            onClick={() => setSelectedTeam(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Povratak na ekipe
          </button>
          <TeamDetails />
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
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">Prijavljene ekipe</h1>
          <p className="text-slate-500">Pregledajte sve ekipe koje sudjeluju u turniru</p>
        </div>

        {/* Category tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-white border-2 border-slate-200 p-1 rounded-xl flex gap-1 shadow-sm">
            {categories.map((category: any) => {
              const isActive = activeCategory === category.category_id.toString();
              return (
                <button
                  key={category.category_id}
                  onClick={() => setActiveCategory(category.category_id.toString())}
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

        {/* Teams list */}
        {teamsLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white border-2 border-slate-100 animate-pulse" />
            ))}
          </div>
        ) : teamsError ? (
          <div className="text-center py-12 text-red-500">Greška pri učitavanju ekipa.</div>
        ) : teams.length > 0 ? (
          <div className="space-y-3">
            {teams.map((team: any) => (
              <div
                key={team.team_id}
                className="group rounded-2xl border-2 border-slate-200 hover:border-[rgb(130,187,202)] bg-white hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => setSelectedTeam(team)}
              >
                <div className="flex items-center gap-4 p-4 sm:p-5">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-slate-100 bg-slate-50 relative overflow-hidden shrink-0">
                    {imageLoading[team.team_id] && (
                      <div className="absolute inset-0 bg-slate-100 animate-pulse" />
                    )}
                    {team.team_photo && !imageErrors[team.team_id] ? (
                      <img
                        src={getImageUrl(team.team_photo)}
                        alt={team.team_name}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${
                          imageLoading[team.team_id] ? 'opacity-0' : 'opacity-100'
                        }`}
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

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-slate-800 leading-tight break-words group-hover:text-[rgb(80,140,160)] transition-colors">
                      {team.team_name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Podstrana
                    </p>
                  </div>

                  {/* Arrow */}
                  <div
                    className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-110"
                    style={{ background: TEAL_BG, color: TEAL }}
                  >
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
            <p>Nema ekipa za ovu kategoriju</p>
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
