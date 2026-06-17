
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import NewsCarousel from '../components/NewsCarousel';
import TodayMatches from '../components/TodayMatches';
import { Calendar, Trophy, Users, Target, Facebook, Instagram, ChevronRight } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import { useTournamentSeason } from '../context/TournamentSeasonContext';

const Index = () => {
  const navigate = useNavigate();
  const { selectedYear, tournaments } = useTournamentSeason();
  const { data: categories = [] } = useCategories();

  // Homepage always shows the active/current tournament, regardless of selectedYear
  const activeYear =
    tournaments.find(t => t.status === 'active')?.year ??
    tournaments[0]?.year ??
    selectedYear;

  const yearsActive = new Date().getFullYear() - 2008 + 1;

  // Scroll reveal refs
  const newsRef    = useScrollReveal<HTMLElement>();
  const matchesRef = useScrollReveal<HTMLElement>();
  const exploreRef = useScrollReveal<HTMLElement>();
  const footerRef  = useScrollReveal<HTMLElement>();

  const { data: allTeams = [] } = useQuery({
    queryKey: ['teams', 'all', activeYear],
    queryFn: async () => {
      const results = await Promise.all(
        (categories as any[]).map(cat =>
          apiClient.get(
            `${api.public.getTeams(cat.category_id)}${activeYear ? `&year=${activeYear}` : ''}`
          ).catch(() => [])
        )
      );
      return results.flat();
    },
    enabled: categories.length > 0 && activeYear !== null,
    staleTime: 5 * 60 * 1000,
  });

  const getTeamLabel = (count: number) => {
    const d = count % 10;
    return [2, 3, 4].includes(d) ? 'Ekipe' : 'Ekipa';
  };

  const handleLiveResultsClick = () => {
    const el = document.querySelector('[data-section="recent-matches"]');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const { data: liveMatchesRaw = [] } = useQuery({
    queryKey: ['matches', 'live-hero'],
    queryFn: () => apiClient.get(api.public.getMatches(undefined, 'uživo')),
    staleTime: 20 * 1000,
    refetchInterval: 20 * 1000,
  });

  const liveMatches = liveMatchesRaw as any[];

  const getLiveTeamNames = (match: any) => {
    if (match.teams && Array.isArray(match.teams) && match.teams.length >= 2)
      return { home: match.teams[0], away: match.teams[1] };
    return { home: match.home_team_name ?? 'Domaći', away: match.away_team_name ?? 'Gosti' };
  };

  const getLiveScore = (match: any) => {
    if (match.scores && Array.isArray(match.scores) && match.scores.length >= 2)
      return { home: match.scores[0] ?? '-', away: match.scores[1] ?? '-' };
    return { home: match.home_score ?? '-', away: match.away_score ?? '-' };
  };

  const exploreLinks = [
    { to: '/bracket',     icon: Trophy,    label: 'Kostur',   desc: 'Pogledajte potpunu strukturu turnira' },
    { to: '/top-scorers', icon: Target,    label: 'Strijelci', desc: 'Pogledajte koji igrači predvode po golovima' },
    { to: '/teams',       icon: Users,     label: 'Ekipe',    desc: 'Pregledajte sve registrirane timove' },
    { to: '/sponsors',    icon: Calendar,  label: 'Sponzori', desc: 'Upoznajte naše turnirske partnere' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section
        className="relative flex items-end overflow-hidden"
        style={{
          minHeight: 'clamp(520px, 88vh, 960px)',
          backgroundImage: "url('/lovable-uploads/tribine.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundColor: '#0f172a',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/55 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

        <div className="relative z-10 w-full px-4 sm:px-8 pb-10 sm:pb-20 pt-28">
          <div className="container mx-auto">

            {/* Edition badge */}
            <div className="hero-enter hero-enter-1 mb-4 sm:mb-5">
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-white/70">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                {selectedYear
                  ? `${activeYear <= 2019 ? activeYear - 2006 : activeYear - 2007}. IZDANJE · ${activeYear}`
                  : 'MALONOGOMETNI TURNIR PODSTRANA'}
              </span>
            </div>

            {/* Title */}
            <h1
              className="hero-enter hero-enter-2 font-black uppercase mb-5 sm:mb-8"
              style={{ fontSize: 'clamp(52px, 12vw, 160px)', lineHeight: 0.88 }}
            >
              <span className="block text-white">PODSTRANA</span>
              <span className="block" style={{ color: 'rgb(130,187,202)' }}>{activeYear ?? ''}</span>
            </h1>

            {/* SEO description */}
            <p className="hero-enter hero-enter-3 text-white/60 text-xs sm:text-sm max-w-xs sm:max-w-md leading-relaxed mb-6 sm:mb-8">
              Malonogometni turnir Podstrana — pratite utakmice, strijelce i rezultate svih kategorija uživo. {yearsActive} godina tradicije.
            </p>

            {/* Stat chips */}
            <div className="hero-enter hero-enter-4 flex flex-wrap gap-2 sm:gap-3">
              <div
                onClick={() => navigate('/matches')}
                className="flex items-center gap-2 cursor-pointer bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2.5 transition-all duration-300 hover:scale-105"
              >
                <Trophy className="w-4 h-4 text-white shrink-0" />
                <span className="text-white font-semibold text-sm">{categories.length} Kategorije</span>
              </div>
              <div
                onClick={() => navigate('/teams')}
                className="flex items-center gap-2 cursor-pointer bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2.5 transition-all duration-300 hover:scale-105"
              >
                <Users className="w-4 h-4 text-white shrink-0" />
                <span className="text-white font-semibold text-sm">{allTeams.length} {getTeamLabel(allTeams.length)}</span>
              </div>
              <div
                onClick={handleLiveResultsClick}
                className="flex items-center gap-2 cursor-pointer bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2.5 transition-all duration-300 hover:scale-105"
              >
                <Target className="w-4 h-4 text-white shrink-0" />
                <span className="text-white font-semibold text-sm">Uživo rezultati</span>
              </div>
            </div>

            {/* ── Live match banner ─────────────────────────────────────────── */}
            {liveMatches.length > 0 && (
              <div className="hero-enter hero-enter-4 mt-6 sm:mt-8 flex flex-col gap-3 max-w-lg">
                {liveMatches.map((match: any) => {
                  const { home, away } = getLiveTeamNames(match);
                  const { home: hs, away: as_ } = getLiveScore(match);
                  const category = match.category_name ?? '';
                  const round = match.round_name ?? '';
                  return (
                    <div
                      key={match.match_id}
                      onClick={() => navigate(`/matches/${match.match_id}`)}
                      className="cursor-pointer group rounded-2xl overflow-hidden border-2 border-red-500 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]"
                      style={{ background: 'rgba(0,0,0,0.55)', boxShadow: '0 0 24px 4px rgba(239,68,68,0.35)' }}
                    >
                      {/* Red top bar */}
                      <div className="bg-red-600 px-4 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
                          <span className="text-white text-xs font-black uppercase tracking-widest">Uživo</span>
                        </div>
                        <span className="text-white/70 text-xs font-semibold truncate ml-2">
                          {[category, round].filter(Boolean).join(' · ')}
                        </span>
                      </div>

                      {/* Score row */}
                      <div className="px-5 py-4 flex items-center gap-3">
                        <span className="flex-1 text-right text-white font-bold text-base sm:text-lg leading-tight truncate">
                          {home}
                        </span>
                        <div className="shrink-0 px-4 py-2 rounded-xl bg-red-600/80 flex items-center gap-1.5">
                          <span className="text-white text-2xl sm:text-3xl font-black tabular-nums">{hs}</span>
                          <span className="text-white/50 text-lg font-light">–</span>
                          <span className="text-white text-2xl sm:text-3xl font-black tabular-nums">{as_}</span>
                        </div>
                        <span className="flex-1 text-left text-white font-bold text-base sm:text-lg leading-tight truncate">
                          {away}
                        </span>
                      </div>

                      {/* CTA */}
                      <div className="px-5 pb-3 flex items-center justify-end gap-1 text-red-300 text-xs font-semibold group-hover:text-white transition-colors">
                        Pratite uživo
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        </div>
      </section>

      {/* ── News ─────────────────────────────────────────────────────────────── */}
      <section ref={newsRef} className="reveal py-10 sm:py-16 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 drop-shadow-sm">
              Najnovije vijesti turnira
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto rounded-full shadow-sm" />
          </div>
          <div className="-mx-4 sm:mx-0 sm:bg-white sm:rounded-3xl sm:shadow-2xl sm:p-8 sm:border sm:border-gray-100">
            <NewsCarousel />
          </div>
        </div>
      </section>

      {/* ── Matches ──────────────────────────────────────────────────────────── */}
      <section
        ref={matchesRef}
        className="reveal py-10 sm:py-16 bg-gradient-to-br from-gray-50 to-blue-50 relative"
        data-section="recent-matches"
      >
        <div className="absolute inset-0 bg-white/30" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 drop-shadow-sm">
              Nedavne utakmice
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-600 mx-auto rounded-full shadow-sm" />
          </div>
          <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-8 border border-gray-100">
            <TodayMatches />
          </div>
        </div>
      </section>

      {/* ── Istražite turnir ─────────────────────────────────────────────────── */}
      <section
        ref={exploreRef}
        className="reveal py-10 sm:py-16 bg-gradient-to-r from-slate-600 via-slate-700 to-slate-800 text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 drop-shadow-lg">Istražite turnir</h2>
            <div className="w-24 h-1 bg-white/50 mx-auto rounded-full shadow-sm" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {exploreLinks.map(({ to, icon: Icon, label, desc }, idx) => (
              <Link
                key={to}
                to={to}
                className="group bg-white/15 backdrop-blur-md rounded-2xl p-4 sm:p-8 text-center hover:bg-white/25 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 shadow-xl border border-white/20"
                style={{ transitionDelay: `${idx * 60}ms` }}
              >
                <div className="bg-white/20 rounded-2xl p-3 sm:p-4 w-fit mx-auto mb-3 sm:mb-6 group-hover:bg-white/30 transition-all duration-300 shadow-lg">
                  <Icon className="w-8 h-8 sm:w-12 sm:h-12 mx-auto drop-shadow-md" />
                </div>
                <h3 className="text-sm sm:text-xl font-bold mb-1 sm:mb-3 drop-shadow-md">{label}</h3>
                <p className="text-xs sm:text-sm drop-shadow-sm hidden sm:block">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer
        ref={footerRef}
        className="reveal bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white py-12 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold mb-4 drop-shadow-md">Podstrana {activeYear ?? ''}</h3>
            <p className="text-gray-300 mb-6 drop-shadow-sm">Spajamo zajednicu kroz nogomet</p>

            <div className="flex justify-center gap-6 mb-8">
              <a
                href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#"
                target="_blank" rel="noopener noreferrer"
                className="group bg-blue-600 hover:bg-blue-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <Facebook className="w-6 h-6 group-hover:drop-shadow-md" />
              </a>
              <a
                href="https://www.instagram.com/malonogometni_turnir_podstrana/"
                target="_blank" rel="noopener noreferrer"
                className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <Instagram className="w-6 h-6 group-hover:drop-shadow-md" />
              </a>
              <a
                href="https://www.tiktok.com/@malonogometni.tur"
                target="_blank" rel="noopener noreferrer"
                className="group bg-slate-800 hover:bg-slate-700 p-4 rounded-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <svg className="w-6 h-6 group-hover:drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                </svg>
              </a>
            </div>

            <div className="text-sm text-gray-400 border-t border-gray-600 pt-6">
              <p>&copy; {activeYear ?? 2026} Malonogometni Turnir Podstrana. Sva prava pridržana.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
