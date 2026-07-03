import React, { useRef, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import Navigation from '../components/Navigation';
import { ArrowLeft, Users, MapPin, Calendar, Shield, Trophy, Clock, ChevronRight } from 'lucide-react';
import { api, apiClient } from '../lib/api';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const TEAL_BORDER = 'rgba(130,187,202,0.3)';
const ORANGE = 'rgb(245,138,102)';
const ORANGE_BG = 'rgba(245,138,102,0.12)';

// Per-card scroll reveal wrapper
const RevealCard = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => el.classList.add('is-visible'), delay);
          observer.unobserve(el);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -32px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);
  return <div ref={ref} className="reveal">{children}</div>;
};

// Round priority: lower = more important (finals first)
const getRoundPriority = (roundName: string): number => {
  const n = (roundName || '').toLowerCase();
  if (/finale/.test(n) && !/polu|četvrt|osmin|šesnaest/.test(n)) return 1;
  if (/polufinale/.test(n)) return 2;
  if (/četvrtfinale/.test(n)) return 3;
  if (/osmin|16\.finala|šesnaestin/.test(n)) return 4;
  if (/32\.finala/.test(n)) return 5;
  if (/64\.finala/.test(n)) return 6;
  return 99;
};

const getImageUrl = (teamPhoto: string) => {
  if (!teamPhoto) return null;
  if (teamPhoto.startsWith('http')) return teamPhoto;
  if (teamPhoto.includes('lovable-uploads')) {
    return teamPhoto.startsWith('/') ? teamPhoto : `/${teamPhoto}`;
  }
  if (teamPhoto.startsWith('/')) {
    return `https://turnir-backend.onrender.com/uploads2${teamPhoto}`;
  }
  return `https://turnir-backend.onrender.com/uploads2/team-photos/${teamPhoto}`;
};

const formatDate = (dateStr: string): string | null => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime()) || d.getTime() <= 0) return null;
  return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${d.getFullYear()}`;
};

const TeamDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const teamId = parseInt(id || '0');
  const { selectedYear } = useTournamentSeason();

  // ?year= from URL (e.g. coming from Hall of Fame link) overrides the global season
  const urlYear = searchParams.get('year') ? parseInt(searchParams.get('year')!) : null;

  // Local year state — initialized from urlYear ?? selectedYear, overridden by season chips
  const [teamYear, setTeamYear] = React.useState<number>(urlYear ?? selectedYear);
  const [yearInitialized, setYearInitialized] = React.useState(false);

  const { data: teamSeasons = [] } = useQuery({
    queryKey: ['teamSeasons', teamId],
    queryFn: () => apiClient.get(api.public.getTeamSeasons(teamId)),
    enabled: !!teamId,
    staleTime: 10 * 60 * 1000,
  });

  // On first load: use urlYear if valid, else prefer selectedYear if available, else most recent
  React.useEffect(() => {
    if (yearInitialized || (teamSeasons as any[]).length === 0) return;
    const years = (teamSeasons as any[]).map((s: any) => s.year);
    if (urlYear && years.includes(urlYear)) {
      setTeamYear(urlYear);
    } else {
      setTeamYear(years.includes(selectedYear) ? selectedYear : years[0]);
    }
    setYearInitialized(true);
  }, [teamSeasons, yearInitialized, selectedYear, urlYear]);

  const yearParam = teamYear ? `?year=${teamYear}` : '';

  const { data: team, isLoading: teamLoading } = useQuery({
    queryKey: ['team', teamId, teamYear],
    queryFn: () => apiClient.get(api.public.getTeamById(teamId) + yearParam),
    enabled: !!teamId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: teamStats, isLoading: statsLoading } = useQuery({
    queryKey: ['teamStats', teamId, teamYear],
    queryFn: () => apiClient.get(api.public.getTeamStatistics(teamId) + yearParam),
    enabled: !!teamId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['players', teamId, teamYear],
    queryFn: () => apiClient.get(api.public.getPlayersByTeam(teamId) + yearParam),
    enabled: !!teamId,
    staleTime: 5 * 60 * 1000,
  });

  const { data: playedMatches = [], isLoading: matchesLoading } = useQuery({
    queryKey: ['playedMatches', teamId, teamYear],
    queryFn: () => apiClient.get(api.public.getPlayedMatchesForTeam(teamId) + yearParam),
    enabled: !!teamId,
    staleTime: 3 * 60 * 1000,
  });

  const { data: nextMatch } = useQuery({
    queryKey: ['nextMatch', teamId, teamYear],
    queryFn: () => apiClient.get(api.public.getNextMatchForTeam(teamId) + yearParam),
    enabled: !!teamId,
    staleTime: 2 * 60 * 1000,
  });

  const { data: championships = [] } = useQuery({
    queryKey: ['teamChampionships', teamId],
    queryFn: () => apiClient.get(api.public.getTeamChampionships(teamId)),
    enabled: !!teamId,
    staleTime: 60 * 60 * 1000,
  });

  const filteredPlayers = (players as any[]).filter((p: any) => p.first_name !== 'Autogol');

  // Sort: finals first, then by date desc within same round priority
  const sortedMatches = [...(playedMatches as any[])].sort((a, b) => {
    const diff = getRoundPriority(a.round_name) - getRoundPriority(b.round_name);
    if (diff !== 0) return diff;
    return new Date(b.match_date).getTime() - new Date(a.match_date).getTime();
  });

  // Opponent name from next match teams array
  const opponentName = nextMatch
    ? ((nextMatch as any).teams as string[])?.find((t: string) => t !== team?.team_name) ?? null
    : null;

  const [photoError, setPhotoError] = React.useState(false);

  if (teamLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-5xl">
          <div className="space-y-4 animate-pulse">
            <div className="h-8 w-40 bg-slate-100 rounded-xl" />
            <div className="h-72 rounded-2xl bg-slate-100" />
            <div className="h-48 rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 text-center text-slate-500">
          <Shield className="w-12 h-12 mx-auto mb-3 text-slate-200" />
          <p>Ekipa nije pronađena.</p>
        </div>
      </div>
    );
  }

  const photoUrl = !photoError && team.team_photo ? getImageUrl(team.team_photo) : null;
  const siteBase = 'Malonogometni turnir Podstrana';

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{team.team_name} | {siteBase}</title>
        <meta name="description" content={`Sve o ekipi ${team.team_name} na Malonogometnom turniru Podstrana — igrači, statistike, odigrane utakmice i raspored.`} />
        <meta property="og:title" content={`${team.team_name} | ${siteBase}`} />
        <meta property="og:description" content={`Pratite ekipu ${team.team_name} na turniru u Podstrani.`} />
        <link rel="canonical" href={`https://malonogometniturnirpodstrana.hr/teams/${teamId}`} />
      </Helmet>
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-5xl">

        {/* Back */}
        <button
          onClick={() => navigate('/teams')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Povratak na ekipe
        </button>

        {/* ── Team info card ── */}
        <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white mb-5">
          <div className="bg-slate-800 px-5 py-3 flex justify-between items-center">
            <span
              className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ background: TEAL_BG, color: TEAL, border: `1px solid ${TEAL_BORDER}` }}
            >
              {team.category_name}
            </span>
            <div className="flex items-center gap-1.5 text-white/60 text-xs">
              <MapPin className="w-3 h-3" />
              Podstrana, Hrvatska
            </div>
          </div>

          <div className="grid md:grid-cols-2">
            {/* Photo */}
            <div className="relative h-64 md:h-auto min-h-[260px] bg-slate-100">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={team.team_name}
                  className="w-full h-full object-cover"
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-slate-400">
                    <Shield className="w-16 h-16 mx-auto mb-2" />
                    <p className="text-sm">Nema fotografije</p>
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="p-6 sm:p-8 flex flex-col justify-center">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-tight mb-2 break-words">
                {team.team_name}
              </h1>

              {team.team_leader_name && (
                <p className="text-sm text-slate-500 mb-3 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  Voditelj: <span className="font-semibold text-slate-700">{team.team_leader_name}</span>
                </p>
              )}

              {/* Championship badges */}
              {(championships as any[]).length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {(championships as any[]).map((ch: any, i: number) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border"
                      style={{
                        background: 'rgba(234,179,8,0.12)',
                        color: '#92400e',
                        borderColor: 'rgba(234,179,8,0.45)',
                      }}
                    >
                      <Trophy className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                      {ch.category_name} prvak · {ch.year}
                    </span>
                  ))}
                </div>
              )}

              {/* Season chips */}
              {(teamSeasons as any[]).length > 1 && (
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {(teamSeasons as any[]).map((s: any) => (
                    <button
                      key={s.year}
                      onClick={() => setTeamYear(s.year)}
                      className="px-3 py-1 rounded-full text-xs font-bold border transition-colors"
                      style={
                        teamYear === s.year
                          ? { background: TEAL, color: '#fff', borderColor: TEAL }
                          : { background: '#fff', color: '#475569', borderColor: '#e2e8f0' }
                      }
                    >
                      {s.year}
                      {s.team_name !== team.team_name && (
                        <span className="ml-1 opacity-70 font-normal">{s.team_name}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {statsLoading ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-slate-100" />)}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl p-4 text-center border" style={{ background: TEAL_BG, borderColor: TEAL_BORDER }}>
                    <div className="text-2xl sm:text-3xl font-black mb-1" style={{ color: TEAL }}>
                      {teamStats?.average_age ? Math.round(teamStats.average_age) : '—'}
                    </div>
                    <div className="text-xs text-slate-500 font-medium leading-tight">Prosjek dobi</div>
                  </div>
                  <div className="rounded-xl p-4 text-center border" style={{ background: ORANGE_BG, borderColor: 'rgba(245,138,102,0.3)' }}>
                    <div className="text-2xl sm:text-3xl font-black mb-1" style={{ color: ORANGE }}>
                      {teamStats?.goals_scored ?? 0}
                    </div>
                    <div className="text-xs text-slate-500 font-medium leading-tight">Postignuti golovi</div>
                  </div>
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

        {/* ── Upcoming match ── shows whenever a future match exists */}
        {nextMatch && (
          <RevealCard>
            <div
              className="mb-5 rounded-2xl overflow-hidden border-2 shadow-sm bg-white cursor-pointer group"
              style={{ borderColor: TEAL_BORDER }}
              onClick={() => navigate(`/matches/${(nextMatch as any).match_id}`)}
            >
              {/* Header */}
              <div className="px-5 py-3 flex items-center justify-between" style={{ background: TEAL }}>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white" />
                  <span className="font-bold text-sm text-white tracking-wide">Nadolazeća utakmica</span>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 text-white">
                  {(nextMatch as any).round_name}
                </span>
              </div>

              {/* VS row */}
              <div className="px-6 py-7 sm:py-8">
                <div className="flex items-center justify-center gap-4 sm:gap-8">
                  {/* Our team */}
                  <div className="flex-1 text-right">
                    <p className="font-black text-slate-800 text-base sm:text-xl leading-tight break-words">
                      {team.team_name}
                    </p>
                  </div>

                  {/* VS badge */}
                  <div
                    className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-sm"
                    style={{ background: TEAL_BG, border: `2px solid ${TEAL_BORDER}` }}
                  >
                    <span className="font-black text-sm sm:text-base" style={{ color: TEAL }}>VS</span>
                  </div>

                  {/* Opponent */}
                  <div className="flex-1 text-left">
                    <p className={`font-black text-base sm:text-xl leading-tight break-words ${opponentName ? 'text-slate-800' : 'text-slate-400'}`}>
                      {opponentName ?? 'TBD'}
                    </p>
                  </div>
                </div>

                {/* Date + time + CTA */}
                <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    {formatDate((nextMatch as any).match_date) && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {formatDate((nextMatch as any).match_date)}
                      </span>
                    )}
                    {(nextMatch as any).match_time && (nextMatch as any).match_time.slice(0, 5) !== '00:00' && (
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        {(nextMatch as any).match_time.slice(0, 5)}
                      </span>
                    )}
                  </div>
                  <span
                    className="flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-full transition-all group-hover:shadow-md"
                    style={{ background: TEAL_BG, color: TEAL, border: `1px solid ${TEAL_BORDER}` }}
                  >
                    Pogledaj utakmicu <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </RevealCard>
        )}

        {/* ── Match history ── */}
        <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white mb-5">
          <div className="bg-slate-800 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-white/70" />
              <span className="text-white font-bold text-sm">Odigrane utakmice</span>
            </div>
            {!matchesLoading && sortedMatches.length > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: TEAL_BG, color: TEAL }}>
                {sortedMatches.length} utakmica
              </span>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {matchesLoading ? (
              <div className="p-5 space-y-3 animate-pulse">
                {[...Array(4)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-slate-100" />)}
              </div>
            ) : sortedMatches.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <Trophy className="w-10 h-10 mx-auto mb-2 text-slate-200" />
                <p className="text-sm">Nema odigranih utakmica</p>
              </div>
            ) : (
              sortedMatches.map((match: any, idx: number) => {
                const isWin = match.result_status === 'win';
                const isLoss = match.result_status === 'loss';
                const isDraw = match.result_status === 'draw';
                const resultColor = isWin ? 'rgb(94,175,120)' : isLoss ? 'rgb(245,138,102)' : isDraw ? 'rgb(148,163,184)' : '#94a3b8';
                const resultBg = isWin ? 'rgba(94,175,120,0.1)' : isLoss ? 'rgba(245,138,102,0.1)' : 'rgba(148,163,184,0.1)';
                const resultLabel = isWin ? 'P' : isLoss ? 'I' : isDraw ? 'N' : '?';
                const hasPenalties = match.team_penalty_score !== null && match.team_penalty_score !== undefined
                  && match.opponent_penalty_score !== null && match.opponent_penalty_score !== undefined;

                return (
                  <RevealCard key={match.match_id} delay={idx * 40}>
                    <div
                      className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors group"
                      onClick={() => navigate(`/matches/${match.match_id}`)}
                    >
                      {/* Result badge */}
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                        style={{ background: resultBg, color: resultColor, border: `1.5px solid ${resultColor}30` }}
                      >
                        {resultLabel}
                      </div>

                      {/* Score */}
                      <div className="shrink-0 text-center min-w-[52px]">
                        {match.team_score !== null && match.opponent_score !== null ? (
                          <>
                            <span className="text-base font-black text-slate-800">
                              {match.team_score}:{match.opponent_score}
                            </span>
                            {hasPenalties && (
                              <div className="text-[10px] text-slate-400 font-semibold">
                                pen. {match.team_penalty_score}:{match.opponent_penalty_score}
                              </div>
                            )}
                          </>
                        ) : (
                          <span className="text-sm text-slate-400">— : —</span>
                        )}
                      </div>

                      {/* Opponent + round */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 text-sm leading-tight truncate group-hover:text-[rgb(80,140,160)] transition-colors">
                          {match.opponent_name ?? 'Nepoznati protivnik'}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                            style={{ background: TEAL_BG, color: TEAL }}
                          >
                            {match.round_name}
                          </span>
                          {formatDate(match.match_date) && (
                            <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                              <Calendar className="w-2.5 h-2.5" />
                              {formatDate(match.match_date)}
                            </span>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 group-hover:text-slate-400 transition-colors" />
                    </div>
                  </RevealCard>
                );
              })
            )}
          </div>
        </div>

        {/* ── Players ── */}
        <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
          <div className="bg-slate-800 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-white/70" />
              <span className="text-white font-bold text-sm">Igrači ekipe</span>
            </div>
            {!playersLoading && filteredPlayers.length > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: TEAL_BG, color: TEAL }}>
                {filteredPlayers.length} {filteredPlayers.length % 10 === 1 ? 'Igrač' : 'Igrača'}
              </span>
            )}
          </div>

          <div className="p-5">
            {playersLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
                {[...Array(6)].map((_, i) => <div key={i} className="h-16 rounded-xl bg-slate-100" />)}
              </div>
            ) : filteredPlayers.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredPlayers.map((player: any, idx: number) => (
                  <div
                    key={player.player_id}
                    className="flex items-center gap-3 p-3 rounded-xl border-2 border-slate-100 hover:border-slate-200 transition-colors bg-white cursor-pointer group"
                    onClick={() => navigate(`/players/${player.player_id}`)}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                      style={{ background: idx % 2 === 0 ? TEAL_BG : ORANGE_BG, color: idx % 2 === 0 ? TEAL : ORANGE }}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 text-sm leading-tight truncate group-hover:text-[rgb(80,140,160)] transition-colors">
                        {player.first_name} {player.last_name}
                      </p>
                      {formatDate(player.birth_date) && (
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" />
                          {formatDate(player.birth_date)}
                        </p>
                      )}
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
    </div>
  );
};

export default TeamDetailPage;
