import React, { useState, useEffect } from 'react';
import Navigation from '../components/Navigation';
import SeasonSelector from '../components/SeasonSelector';
import { Target, Trophy, TrendingUp, Medal } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';

const TEAL = 'rgb(130,187,202)';
const TEAL_BG = 'rgba(130,187,202,0.12)';
const ORANGE = 'rgb(245,138,102)';
const ORANGE_BG = 'rgba(245,138,102,0.12)';

const MEDAL = [
  { border: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'text-yellow-500', icon: '🥇' },
  { border: '#9CA3AF', bg: 'rgba(156,163,175,0.1)', label: 'text-slate-400', icon: '🥈' },
  { border: ORANGE, bg: ORANGE_BG, label: 'text-orange-400', icon: '🥉' },
];

const TopScorers = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('');
  const { selectedYear } = useTournamentSeason();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      const seniori = categories.find((cat: any) =>
        cat.name.toLowerCase().includes('seniori') || cat.name.toLowerCase().includes('senior')
      );
      setActiveCategory((seniori || categories[0]).category_id.toString());
    }
  }, [categories, activeCategory]);

  const { data: topScorers = [], isLoading, error } = useQuery({
    queryKey: ['topScorers', activeCategory, selectedYear],
    queryFn: () => {
      const url = `${api.public.getTopScorersByCategory(parseInt(activeCategory))}${selectedYear ? `?year=${selectedYear}` : ''}`;
      return apiClient.get(url);
    },
    enabled: !!activeCategory && !categoriesLoading && selectedYear !== null,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  let scorersWithRank = (topScorers as any[]).map((scorer, index) => ({
    ...scorer,
    rank: index + 1,
    total_goals: parseInt(scorer.goals) || parseInt(scorer.goals_scored) || 0,
    team_name: scorer.team_name || 'Tim TBD',
  }));

  // Hardcode Nerlović for veterans (category 2) — only for 2025 season
  if (activeCategory === '2' && selectedYear === 2025) {
    const nerlovicData = {
      player_id: 'nerlovic_hardcoded',
      first_name: 'Marin',
      last_name: 'Nerlović',
      team_name: 'PODSTRANA',
      goals_scored: 2,
      rank: 1,
      total_goals: 2,
    };
    scorersWithRank = scorersWithRank.filter(
      (s) => !s.last_name?.toLowerCase().includes('nerlović') && !s.first_name?.toLowerCase().includes('nerlović')
    );
    scorersWithRank = [nerlovicData, ...scorersWithRank.map((s, i) => ({ ...s, rank: i + 2 }))];
  }

  const activeCategoryName = categories.find(
    (c: any) => c.category_id.toString() === activeCategory
  )?.name;

  const top3 = scorersWithRank.slice(0, 3);
  const rest = scorersWithRank.slice(3);

  if (categoriesLoading || !activeCategory) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16 text-center text-slate-500">Učitavam...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-5xl">

        {/* ── Page header ── */}
        <div className="text-center mb-10">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: ORANGE_BG, border: `2px solid rgba(245,138,102,0.3)` }}
          >
            <Target className="w-8 h-8" style={{ color: ORANGE }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-3">Najbolji strijelci</h1>
          <SeasonSelector />
        </div>

        {/* ── Category tabs ── */}
        <div className="flex justify-center mb-10">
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

        {/* ── Content ── */}
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 rounded-2xl bg-white border-2 border-slate-100 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500">Greška pri učitavanju strijelaca.</div>
        ) : scorersWithRank.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Target className="w-12 h-12 mx-auto mb-3 text-slate-200" />
            <p>Nema strijelaca za {activeCategoryName}</p>
          </div>
        ) : (
          <div className="space-y-6">

            {/* ── Podium top 3 ── */}
            {top3.length >= 1 && (
              <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
                {/* header */}
                <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  <span className="text-white font-bold text-sm">Prva 3 strijelca — {activeCategoryName}</span>
                </div>

                <div className="p-5">
                  {/* podium layout: 2nd | 1st | 3rd on desktop, stacked mobile */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* reorder: [2nd, 1st, 3rd] on desktop */}
                    {[
                      top3[1] ? { ...top3[1], colOrder: 'sm:order-1' } : null,
                      top3[0] ? { ...top3[0], colOrder: 'sm:order-2' } : null,
                      top3[2] ? { ...top3[2], colOrder: 'sm:order-3' } : null,
                    ]
                      .filter(Boolean)
                      .map((scorer: any) => {
                        const m = MEDAL[scorer.rank - 1];
                        const isFirst = scorer.rank === 1;
                        return (
                          <div
                            key={scorer.player_id}
                            className={`${scorer.colOrder} relative rounded-2xl border-2 p-5 text-center transition-all duration-200 ${isFirst ? 'sm:scale-105 sm:-translate-y-2' : ''}`}
                            style={{ borderColor: m.border, background: m.bg }}
                          >
                            {/* medal emoji */}
                            <div className="text-3xl mb-3">{m.icon}</div>

                            {/* rank badge */}
                            <div
                              className="absolute -top-3 -right-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black text-white shadow-lg"
                              style={{ background: m.border }}
                            >
                              {scorer.rank}
                            </div>

                            <p
                              className={`font-black text-slate-800 text-base sm:text-lg leading-tight mb-1 ${scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                              onClick={() => scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' && navigate(`/players/${scorer.player_id}`)}
                            >
                              {scorer.first_name} {scorer.last_name}
                            </p>
                            <p
                              className={`text-slate-500 text-sm mb-3 truncate ${scorer.team_id ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                              onClick={() => scorer.team_id && navigate(`/teams/${scorer.team_id}`)}
                            >{scorer.team_name}</p>

                            {/* goals */}
                            <div
                              className="text-4xl sm:text-5xl font-black"
                              style={{ color: isFirst ? ORANGE : TEAL }}
                            >
                              {scorer.total_goals}
                            </div>
                            <div className="text-xs text-slate-400 mt-1 font-medium uppercase tracking-wider">
                              {scorer.total_goals === 1 ? 'gol' : scorer.total_goals < 5 ? 'gola' : 'golova'}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {/* ── Full leaderboard ── */}
            <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
              {/* header */}
              <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-white/70" />
                <span className="text-white font-bold text-sm">{activeCategoryName} — kompleta ljestvica</span>
              </div>

              {/* Mobile cards */}
              <div className="sm:hidden divide-y divide-slate-100">
                {scorersWithRank.map((scorer) => {
                  const m = scorer.rank <= 3 ? MEDAL[scorer.rank - 1] : null;
                  return (
                    <div key={scorer.player_id} className="flex items-center gap-3 px-4 py-3">
                      {/* rank */}
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black shrink-0"
                        style={
                          m
                            ? { background: m.bg, color: m.border, border: `1.5px solid ${m.border}` }
                            : { background: TEAL_BG, color: TEAL }
                        }
                      >
                        {scorer.rank}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-semibold text-slate-800 text-sm leading-tight ${scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                          onClick={() => scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' && navigate(`/players/${scorer.player_id}`)}
                        >
                          {scorer.first_name} {scorer.last_name}
                        </p>
                        <p
                          className={`text-xs text-slate-400 truncate ${scorer.team_id ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                          onClick={() => scorer.team_id && navigate(`/teams/${scorer.team_id}`)}
                        >{scorer.team_name}</p>
                      </div>
                      <div
                        className="text-2xl font-black shrink-0"
                        style={{ color: scorer.rank === 1 ? ORANGE : TEAL }}
                      >
                        {scorer.total_goals}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden sm:block">
                {/* table header */}
                <div className="grid grid-cols-12 bg-slate-50 border-b-2 border-slate-100 px-6 py-3">
                  <div className="col-span-1 text-xs font-bold text-slate-400 uppercase tracking-wider">#</div>
                  <div className="col-span-5 text-xs font-bold text-slate-400 uppercase tracking-wider">Igrač</div>
                  <div className="col-span-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Tim</div>
                  <div className="col-span-2 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Golovi</div>
                </div>

                <div className="divide-y divide-slate-100">
                  {scorersWithRank.map((scorer, idx) => {
                    const m = scorer.rank <= 3 ? MEDAL[scorer.rank - 1] : null;
                    const isEven = idx % 2 === 0;
                    return (
                      <div
                        key={scorer.player_id}
                        className="grid grid-cols-12 items-center px-6 py-4 transition-colors hover:bg-slate-50"
                        style={m ? { borderLeft: `3px solid ${m.border}` } : {}}
                      >
                        {/* rank */}
                        <div className="col-span-1">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black"
                            style={
                              m
                                ? { background: m.bg, color: m.border, border: `1.5px solid ${m.border}` }
                                : isEven
                                ? { background: TEAL_BG, color: TEAL }
                                : { background: ORANGE_BG, color: ORANGE }
                            }
                          >
                            {scorer.rank}
                          </div>
                        </div>

                        {/* name */}
                        <div className="col-span-5">
                          <p
                            className={`font-bold text-slate-800 ${scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                            onClick={() => scorer.player_id && scorer.player_id !== 'nerlovic_hardcoded' && navigate(`/players/${scorer.player_id}`)}
                          >
                            {scorer.first_name} {scorer.last_name}
                          </p>
                        </div>

                        {/* team */}
                        <div className="col-span-4">
                          <p
                            className={`text-slate-500 text-sm ${scorer.team_id ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
                            onClick={() => scorer.team_id && navigate(`/teams/${scorer.team_id}`)}
                          >{scorer.team_name}</p>
                        </div>

                        {/* goals */}
                        <div className="col-span-2 text-center">
                          <span
                            className="text-3xl font-black"
                            style={{ color: scorer.rank === 1 ? ORANGE : TEAL }}
                          >
                            {scorer.total_goals}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopScorers;
