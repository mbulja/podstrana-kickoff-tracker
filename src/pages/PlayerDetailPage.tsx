import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Navigation from '../components/Navigation';
import { ArrowLeft, Calendar, Trophy, User, ChevronRight, Target, Star, Shield } from 'lucide-react';
import { api, apiClient } from '../lib/api';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const TEAL_BORDER = 'rgba(130,187,202,0.3)';
const ORANGE = 'rgb(245,138,102)';
const ORANGE_BG = 'rgba(245,138,102,0.12)';
const NAVY = 'rgb(20,40,80)';

const AWARD_CONFIG: Record<string, { label: string; Icon: React.ElementType; bg: string; color: string; border: string }> = {
  best_scorer:     { label: 'Najbolji strijelac', Icon: Target, bg: 'rgba(234,179,8,0.12)', color: '#92400e', border: 'rgba(234,179,8,0.4)' },
  best_player:     { label: 'Najbolji igrač',    Icon: Star,   bg: 'rgba(234,179,8,0.12)', color: '#92400e', border: 'rgba(234,179,8,0.4)' },
  best_goalkeeper: { label: 'Najbolji golman',   Icon: Shield, bg: 'rgba(99,102,241,0.1)', color: '#3730a3', border: 'rgba(99,102,241,0.3)' },
};

const formatDate = (dateStr: string): string | null => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime()) || d.getFullYear() < 1920) return null;
  return `${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}.${d.getFullYear()}`;
};

const PlayerDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const playerId = parseInt(id || '0');
  const { selectedYear } = useTournamentSeason();

  const { data, isLoading } = useQuery({
    queryKey: ['playerCareer', playerId],
    queryFn: () => apiClient.get(api.public.getPlayerCareer(playerId)),
    enabled: !!playerId,
    staleTime: 5 * 60 * 1000,
  });

  const player = data?.player;
  const career: any[] = data?.career ?? [];
  const matches: any[] = data?.matches ?? [];
  const awards: any[] = data?.awards ?? [];
  const championships: any[] = data?.championships ?? [];

  const totals = career.reduce(
    (acc, row) => ({
      nastupa: acc.nastupa + Number(row.nastupa),
      golova: acc.golova + Number(row.golova),
      zuti: acc.zuti + Number(row.zuti_kartoni),
      crveni: acc.crveni + Number(row.crveni_kartoni),
    }),
    { nastupa: 0, golova: 0, zuti: 0, crveni: 0 }
  );

  // currentYear = the real active season year, never the selected filter year
  const currentYear = new Date().getFullYear();
  const currentSeasonRows = career.filter(r => Number(r.year) === currentYear);

  // Group matches by year, newest first
  const matchesByYear = matches.reduce((acc: Record<number, any[]>, m: any) => {
    const y = m.year ?? 0;
    if (!acc[y]) acc[y] = [];
    acc[y].push(m);
    return acc;
  }, {});
  const sortedYears = Object.keys(matchesByYear).map(Number).sort((a, b) => b - a);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <div className="space-y-4 animate-pulse">
            <div className="h-8 w-40 bg-slate-100 rounded-xl" />
            <div className="h-48 rounded-2xl bg-slate-100" />
            <div className="h-64 rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 text-center text-slate-500">
          <User className="w-12 h-12 mx-auto mb-3 text-slate-200" />
          <p>Igrač nije pronađen.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8 max-w-4xl">

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Povratak
        </button>

        {/* Player header */}
        <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white mb-5">
          <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
            <User className="w-4 h-4 text-white/70" />
            <span className="text-white font-bold text-sm">Profil igrača</span>
          </div>
          <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-800">
                {player.first_name} {player.last_name}
              </h1>
              {formatDate(player.birth_date) && (
                <p className="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(player.birth_date)}
                </p>
              )}
              {(awards.length > 0 || championships.length > 0) && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {championships.map((ch, i) => (
                    <span
                      key={`ch-${i}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                      style={{ background: 'rgba(234,179,8,0.15)', color: '#78350f', borderColor: 'rgba(234,179,8,0.5)' }}
                    >
                      <Trophy className="w-3 h-3" />
                      Prvaci · {ch.category_name} {ch.year}
                    </span>
                  ))}
                  {awards.map((award, i) => {
                    const cfg = AWARD_CONFIG[award.award_type] ?? {
                      label: award.award_type, Icon: Trophy,
                      bg: 'rgba(234,179,8,0.1)', color: '#92400e', border: 'rgba(234,179,8,0.35)'
                    };
                    const { Icon } = cfg;
                    return (
                      <span
                        key={`aw-${i}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border"
                        style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.border }}
                      >
                        <Icon className="w-3 h-3" />
                        {cfg.label} · {award.category_name} {award.year}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            {currentSeasonRows.length > 0 && (
              <div className="flex flex-col gap-2 shrink-0">
                {currentSeasonRows.map((row, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    {currentSeasonRows.length > 1 && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-right">
                        {row.category_name} {currentYear}
                      </span>
                    )}
                    <div className="flex gap-2">
                      <div className="rounded-xl px-4 py-2.5 text-center border" style={{ background: TEAL_BG, borderColor: TEAL_BORDER }}>
                        <div className="text-xl font-black" style={{ color: TEAL }}>{row.golova}</div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {currentSeasonRows.length === 1 ? `Golovi ${currentYear}` : 'Golovi'}
                        </div>
                      </div>
                      <div className="rounded-xl px-4 py-2.5 text-center border" style={{ background: ORANGE_BG, borderColor: 'rgba(245,138,102,0.3)' }}>
                        <div className="text-xl font-black" style={{ color: ORANGE }}>{row.nastupa}</div>
                        <div className="text-[10px] text-slate-500 font-medium">
                          {currentSeasonRows.length === 1 ? `Nastupi ${currentYear}` : 'Nastupi'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Career stats — card per season */}
        <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white mb-5">
          <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-white/70" />
            <span className="text-white font-bold text-sm">Statistika po sezonama</span>
          </div>
          {career.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Trophy className="w-10 h-10 mx-auto mb-2 text-slate-200" />
              <p className="text-sm">Nema podataka o karijernoj statistici</p>
            </div>
          ) : (
            <div>
              {career.map((row, idx) => {
                const isCurrentSeason = Number(row.year) === currentYear;
                return (
                  <div
                    key={idx}
                    className="px-5 py-4 border-b border-slate-100"
                    style={isCurrentSeason ? { background: 'rgba(130,187,202,0.05)' } : undefined}
                  >
                    {/* Season header row */}
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="text-base font-black px-2.5 py-0.5 rounded-lg"
                        style={
                          isCurrentSeason
                            ? { background: TEAL_BG, color: TEAL }
                            : { background: 'rgba(20,40,80,0.07)', color: NAVY }
                        }
                      >
                        {row.year}
                      </span>
                      <span className="font-semibold text-slate-700 text-sm">{row.team_name}</span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full ml-auto"
                        style={{ background: TEAL_BG, color: TEAL }}
                      >
                        {row.category_name}
                      </span>
                      {isCurrentSeason && (
                        <span
                          className="text-[10px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wide"
                          style={{ background: TEAL, color: '#fff' }}
                        >
                          Aktualna
                        </span>
                      )}
                    </div>
                    {/* Per-season stats tiles */}
                    <div className="grid grid-cols-4 gap-2">
                      <div className="rounded-xl px-3 py-2 text-center" style={{ background: 'rgba(148,163,184,0.08)' }}>
                        <div className="text-lg font-black text-slate-700">{row.nastupa}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Nastupi</div>
                      </div>
                      <div className="rounded-xl px-3 py-2 text-center" style={{ background: TEAL_BG }}>
                        <div className="text-lg font-black" style={{ color: TEAL }}>{row.golova}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Golovi</div>
                      </div>
                      <div className="rounded-xl px-3 py-2 text-center" style={{ background: 'rgba(234,179,8,0.08)' }}>
                        <div className="text-lg font-black text-yellow-600">{row.zuti_kartoni}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Žuti</div>
                      </div>
                      <div className="rounded-xl px-3 py-2 text-center" style={{ background: 'rgba(239,68,68,0.07)' }}>
                        <div className="text-lg font-black text-red-500">{row.crveni_kartoni}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Crveni</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Career totals */}
              <div className="px-5 py-4 bg-slate-50 border-t-2 border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Ukupna statistika</div>
                <div className="grid grid-cols-4 gap-2">
                  <div className="rounded-xl px-3 py-2 text-center bg-white border border-slate-200">
                    <div className="text-lg font-black text-slate-700">{totals.nastupa}</div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Nastupi</div>
                  </div>
                  <div className="rounded-xl px-3 py-2 text-center bg-white border border-slate-200">
                    <div className="text-lg font-black" style={{ color: TEAL }}>{totals.golova}</div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Golovi</div>
                  </div>
                  <div className="rounded-xl px-3 py-2 text-center bg-white border border-slate-200">
                    <div className="text-lg font-black text-yellow-600">{totals.zuti}</div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Žuti</div>
                  </div>
                  <div className="rounded-xl px-3 py-2 text-center bg-white border border-slate-200">
                    <div className="text-lg font-black text-red-500">{totals.crveni}</div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Crveni</div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-3 leading-relaxed">
                  * Statistika se bilježi od 2025. godine.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Matches played — grouped by season */}
        {matches.length > 0 && (
          <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
            <div className="bg-slate-800 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-white/70" />
                <span className="text-white font-bold text-sm">Odigrane utakmice</span>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: TEAL_BG, color: TEAL }}>
                {matches.length} utakmica
              </span>
            </div>

            {sortedYears.map((year, yearIdx) => {
              const yearMatches = matchesByYear[year];
              const isCurrentY = year === currentYear;
              return (
                <div key={year} className={yearIdx > 0 ? 'border-t-4 border-slate-100' : ''}>
                  {/* Season divider */}
                  <div
                    className="px-5 py-3 flex items-center gap-2 border-b border-slate-100"
                    style={{ background: isCurrentY ? 'rgba(130,187,202,0.08)' : 'rgba(20,40,80,0.03)' }}
                  >
                    <span
                      className="text-xs font-black px-2 py-0.5 rounded-md"
                      style={
                        isCurrentY
                          ? { background: TEAL, color: '#fff' }
                          : { background: 'rgba(20,40,80,0.1)', color: NAVY }
                      }
                    >
                      {year}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {yearMatches.length} {yearMatches.length === 1 ? 'utakmica' : 'utakmice'}
                    </span>
                    {isCurrentY && (
                      <span className="text-[10px] font-black uppercase tracking-wide ml-1" style={{ color: TEAL }}>
                        · Aktualna sezona
                      </span>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100">
                    {yearMatches.map((match: any) => {
                      const isWin = match.result_status === 'win';
                      const isLoss = match.result_status === 'loss';
                      const isDraw = match.result_status === 'draw';
                      const resultColor = isWin ? 'rgb(94,175,120)' : isLoss ? ORANGE : '#94a3b8';
                      const resultBg = isWin ? 'rgba(94,175,120,0.1)' : isLoss ? ORANGE_BG : 'rgba(148,163,184,0.1)';
                      const resultLabel = isWin ? 'P' : isLoss ? 'I' : isDraw ? 'N' : '?';
                      const hasPenalties = match.our_penalty_score !== null && match.our_penalty_score !== undefined
                        && match.opponent_penalty_score !== null && match.opponent_penalty_score !== undefined;

                      return (
                        <div
                          key={match.match_id}
                          className="flex items-center gap-3 px-4 sm:px-5 py-3.5 cursor-pointer hover:bg-slate-50 transition-colors group"
                          onClick={() => navigate(`/matches/${match.match_id}`)}
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                            style={{ background: resultBg, color: resultColor, border: `1.5px solid ${resultColor}30` }}
                          >
                            {resultLabel}
                          </div>
                          <div className="shrink-0 text-center min-w-[52px]">
                            {match.our_score !== null && match.opponent_score !== null ? (
                              <>
                                <span className="text-base font-black text-slate-800">
                                  {match.our_score}:{match.opponent_score}
                                </span>
                                {hasPenalties && (
                                  <div className="text-[10px] text-slate-400 font-semibold">
                                    pen. {match.our_penalty_score}:{match.opponent_penalty_score}
                                  </div>
                                )}
                              </>
                            ) : (
                              <span className="text-sm text-slate-400">— : —</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 text-sm truncate group-hover:text-[rgb(80,140,160)] transition-colors">
                              {match.our_team_name} vs {match.opponent_name ?? 'Nepoznati protivnik'}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: TEAL_BG, color: TEAL }}>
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
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default PlayerDetailPage;
