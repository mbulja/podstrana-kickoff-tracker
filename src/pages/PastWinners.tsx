import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Instagram, Target, Star, Shield } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiClient } from '../lib/api';

const TEAL   = 'rgb(130,187,202)';
const ORANGE = 'rgb(245,138,102)';
const GREEN  = 'rgb(94,175,120)';

const TEAL_BG   = 'rgba(130,187,202,0.10)';
const ORANGE_BG = 'rgba(245,138,102,0.10)';
const GREEN_BG  = 'rgba(94,175,120,0.10)';

const TEAL_BORDER   = 'rgba(130,187,202,0.35)';
const ORANGE_BORDER = 'rgba(245,138,102,0.35)';
const GREEN_BORDER  = 'rgba(94,175,120,0.35)';

// Colours cycle per category index (first, second, third...)
const CATEGORY_ACCENTS = [
  { color: TEAL,   bg: TEAL_BG,   border: TEAL_BORDER },
  { color: GREEN,  bg: GREEN_BG,  border: GREEN_BORDER },
  { color: ORANGE, bg: ORANGE_BG, border: ORANGE_BORDER },
];

const RevealCard = ({ children }: { children: React.ReactNode }) => {
  const ref = useScrollReveal<HTMLDivElement>({ threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
  return <div ref={ref} className="reveal">{children}</div>;
};

const editionOf = (year: number) => year <= 2019 ? year - 2006 : year - 2007;

// ── Hardcoded historical data (2007–2024) ─────────────────────────────────────
type HardcodedRow = { year: number; entries: { category_name: string; winner_name: string }[] };

const HARDCODED: HardcodedRow[] = [
  { year: 2024, entries: [{ category_name: 'Seniori', winner_name: 'BILI 9 PRISKA MED' }, { category_name: 'Veterani', winner_name: 'PODSTRANA' }] },
  { year: 2023, entries: [{ category_name: 'Seniori', winner_name: 'CESTOGRADNJA' }, { category_name: 'Veterani', winner_name: 'CB LEONARDA' }] },
  { year: 2022, entries: [{ category_name: 'Seniori', winner_name: 'INEL' }, { category_name: 'Veterani', winner_name: 'CB LEONARDA' }] },
  { year: 2021, entries: [{ category_name: 'Seniori', winner_name: 'INEL' }, { category_name: 'Veterani', winner_name: 'PODSTRANA' }] },
  { year: 2019, entries: [{ category_name: 'Seniori', winner_name: 'CB FARAON' }, { category_name: 'Veterani', winner_name: 'SINTAKSA' }] },
  { year: 2018, entries: [{ category_name: 'Seniori', winner_name: 'M CAFFE PODSTRANA' }, { category_name: 'Veterani', winner_name: 'PODSTRANA ATT SUZUKI' }] },
  { year: 2017, entries: [{ category_name: 'Seniori', winner_name: 'MADUNIĆ BUS' }] },
  { year: 2016, entries: [{ category_name: 'Seniori', winner_name: 'HERCEGOVAC VISOKO POTKROVLJE' }] },
  { year: 2015, entries: [{ category_name: 'Seniori', winner_name: 'MADUNIĆ BUS' }] },
  { year: 2014, entries: [{ category_name: 'Seniori', winner_name: 'GENOA HNS' }] },
  { year: 2013, entries: [{ category_name: 'Seniori', winner_name: 'KONOBA ARGOLA' }] },
  { year: 2012, entries: [{ category_name: 'Seniori', winner_name: 'VISOKO POTKROVLJE HERCEGOVAC' }] },
  { year: 2011, entries: [{ category_name: 'Seniori', winner_name: 'ZLATKO CELENT' }] },
  { year: 2010, entries: [{ category_name: 'Seniori', winner_name: 'SVETI JOSIP' }] },
  { year: 2009, entries: [{ category_name: 'Seniori', winner_name: 'KONOBA DALMATINO' }] },
  { year: 2008, entries: [{ category_name: 'Seniori', winner_name: 'PRAKTIKA' }] },
  { year: 2007, entries: [{ category_name: 'Seniori', winner_name: 'GUJ SLIVNO' }] },
];

type YearBlock = {
  year: number;
  entries: { category_name: string; winner_name: string; team_id?: number | null }[];
  fromDb: boolean;
};

const WinnerTile = ({
  label, name, teamId, year, accent, accentBg, accentBorder, clickable,
}: {
  label: string; name: string; teamId?: number | null; year: number;
  accent: string; accentBg: string; accentBorder: string; clickable: boolean;
}) => {
  const navigate = useNavigate();
  return (
    <div className="text-center flex flex-col items-center">
      <div className="flex items-center gap-1.5 mb-3">
        <Trophy className="w-4 h-4" style={{ color: accent }} />
        <span className="text-sm font-bold" style={{ color: accent }}>{label}</span>
      </div>
      <div
        className="w-full rounded-2xl p-5 border-2 flex flex-col items-center gap-2"
        style={{ background: accentBg, borderColor: accentBorder }}
      >
        <span className="text-3xl">🏆</span>
        <span
          className={`font-black text-slate-800 text-sm sm:text-base leading-tight text-center ${
            clickable && teamId ? 'cursor-pointer hover:text-[rgb(80,140,160)] underline underline-offset-2 transition-colors' : ''
          }`}
          onClick={() => clickable && teamId && navigate(`/teams/${teamId}?year=${year}`)}
        >
          {name}
        </span>
      </div>
    </div>
  );
};

const AWARD_CONFIG: Record<string, { label: string; Icon: React.ElementType; color: string; bg: string }> = {
  best_scorer:     { label: 'Najbolji strijelac', Icon: Target, color: '#92400e', bg: 'rgba(234,179,8,0.10)' },
  best_player:     { label: 'Najbolji igrač',    Icon: Star,   color: '#92400e', bg: 'rgba(234,179,8,0.10)' },
  best_goalkeeper: { label: 'Najbolji golman',   Icon: Shield, color: '#3730a3', bg: 'rgba(99,102,241,0.08)' },
};

const PastWinners = () => {
  const headerRef = useScrollReveal<HTMLDivElement>();
  const navigate = useNavigate();
  const championsRef = React.useRef<HTMLDivElement>(null);
  const awardsRef = React.useRef<HTMLDivElement>(null);

  const scrollTo = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const { data: dbData = [] } = useQuery({
    queryKey: ['hallOfFame'],
    queryFn: () => apiClient.get(api.public.getHallOfFame()),
    staleTime: 10 * 60 * 1000,
  });

  const { data: awardsData = [] } = useQuery({
    queryKey: ['seasonAwards'],
    queryFn: () => apiClient.get(api.public.getSeasonAwards()),
    staleTime: 10 * 60 * 1000,
  });

  // Merge: DB data (2025+) on top, hardcoded below, sorted newest first
  const dbYears = new Set((dbData as any[]).map((b: any) => b.year));
  const allBlocks: YearBlock[] = [
    ...(dbData as any[]).map((b: any) => ({
      year: b.year,
      entries: b.entries,
      fromDb: true,
    })),
    ...HARDCODED.filter(h => !dbYears.has(h.year)).map(h => ({
      ...h,
      fromDb: false,
    })),
  ].sort((a, b) => b.year - a.year);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-4xl">

        <div ref={headerRef} className="reveal text-center mb-12">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: 'rgba(245,138,102,0.12)', border: '2px solid rgba(245,138,102,0.3)' }}
          >
            <Trophy className="w-8 h-8" style={{ color: ORANGE }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">Hall of Fame</h1>
          <p className="text-slate-500 mb-6">Prvaci Malonogometnog turnira Podstrana kroz sve godine</p>

          {/* Jump buttons */}
          <div className="flex justify-center gap-3 flex-wrap">
            <button
              onClick={() => scrollTo(championsRef)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all hover:shadow-md"
              style={{ background: 'rgba(245,138,102,0.10)', borderColor: 'rgba(245,138,102,0.35)', color: '#c2410c' }}
            >
              <Trophy className="w-4 h-4" />
              Prvaci
            </button>
            <button
              onClick={() => scrollTo(awardsRef)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all hover:shadow-md"
              style={{ background: 'rgba(234,179,8,0.10)', borderColor: 'rgba(234,179,8,0.35)', color: '#92400e' }}
            >
              <Star className="w-4 h-4" />
              Nagrađeni pojedinci
            </button>
          </div>
        </div>

        <div ref={championsRef} className="space-y-5">
          {allBlocks.map((block) => {
            const edition = editionOf(block.year);
            const cols = block.entries.length;

            return (
              <RevealCard key={block.year}>
                <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
                  <div className="bg-slate-800 px-5 py-4 flex items-center justify-between">
                    <div className="flex items-baseline gap-3">
                      <span className="text-white font-black text-3xl sm:text-4xl tracking-tight">
                        {block.year}
                      </span>
                      <span
                        className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                        style={{ background: TEAL_BG, color: TEAL, border: `1px solid ${TEAL_BORDER}` }}
                      >
                        {edition}. izdanje
                      </span>
                    </div>
                    <Trophy className="w-6 h-6 text-white/20" />
                  </div>

                  <div className={`p-5 grid gap-4 ${
                    cols >= 3 ? 'sm:grid-cols-3' : cols === 2 ? 'sm:grid-cols-2' : 'max-w-sm mx-auto'
                  }`}>
                    {block.entries.map((entry, i) => {
                      const accent = CATEGORY_ACCENTS[i % CATEGORY_ACCENTS.length];
                      return (
                        <WinnerTile
                          key={entry.category_name}
                          label={`${entry.category_name} prvak`}
                          name={entry.winner_name}
                          teamId={(entry as any).team_id}
                          year={block.year}
                          accent={accent.color}
                          accentBg={accent.bg}
                          accentBorder={accent.border}
                          clickable={block.fromDb}
                        />
                      );
                    })}
                  </div>
                </div>
              </RevealCard>
            );
          })}
        </div>

        {/* ── Nagrađeni pojedinci ── */}
        <div ref={awardsRef} className="mt-14 scroll-mt-20">
          {/* Section header */}
          <div className="text-center mb-8">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-3 shadow-lg"
              style={{ background: 'rgba(234,179,8,0.12)', border: '2px solid rgba(234,179,8,0.3)' }}
            >
              <Star className="w-7 h-7" style={{ color: '#d97706' }} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-1">Nagrađeni pojedinci</h2>
            <p className="text-slate-400 text-sm">Evidencija individualnih nagrada vodi se od 2025. godine</p>
          </div>

          {(awardsData as any[]).length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm">
              Još nema dodijeljenih individualnih nagrada.
            </div>
          ) : (
            <div className="space-y-5">
              {(awardsData as any[]).map((yearBlock: any) => {
                // Group by category
                const byCategory: Record<number, { category_name: string; awards: any[] }> = {};
                for (const award of yearBlock.awards) {
                  if (!byCategory[award.category_id]) {
                    byCategory[award.category_id] = { category_name: award.category_name, awards: [] };
                  }
                  byCategory[award.category_id].awards.push(award);
                }
                const categories = Object.values(byCategory);
                const edition = editionOf(yearBlock.year);

                return (
                  <RevealCard key={yearBlock.year}>
                    <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
                      {/* Year header */}
                      <div className="bg-slate-800 px-5 py-4 flex items-center justify-between">
                        <div className="flex items-baseline gap-3">
                          <span className="text-white font-black text-3xl sm:text-4xl tracking-tight">
                            {yearBlock.year}
                          </span>
                          <span
                            className="text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                            style={{ background: 'rgba(234,179,8,0.15)', color: '#d97706', border: '1px solid rgba(234,179,8,0.3)' }}
                          >
                            {edition}. izdanje
                          </span>
                        </div>
                        <Star className="w-6 h-6 text-white/20" />
                      </div>

                      {/* Awards by category */}
                      <div className={`p-5 grid gap-4 ${categories.length >= 3 ? 'sm:grid-cols-3' : categories.length === 2 ? 'sm:grid-cols-2' : 'max-w-sm mx-auto'}`}>
                        {categories.map((cat, catIdx) => {
                          const accent = CATEGORY_ACCENTS[catIdx % CATEGORY_ACCENTS.length];
                          return (
                            <div key={cat.category_name} className="flex flex-col">
                              {/* Category label */}
                              <div className="flex items-center gap-1.5 mb-2.5">
                                <Trophy className="w-3.5 h-3.5" style={{ color: accent.color }} />
                                <span className="text-xs font-bold uppercase tracking-wide" style={{ color: accent.color }}>
                                  {cat.category_name}
                                </span>
                              </div>
                              {/* Awards */}
                              <div
                                className="rounded-2xl p-4 border-2 space-y-2.5 flex-1"
                                style={{ background: accent.bg, borderColor: accent.border }}
                              >
                                {cat.awards.map((award: any) => {
                                  const cfg = AWARD_CONFIG[award.award_type];
                                  if (!cfg) return null;
                                  const { Icon } = cfg;
                                  return (
                                    <div key={award.award_type} className="flex items-start gap-2">
                                      <div
                                        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                                        style={{ background: cfg.bg }}
                                      >
                                        <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-none mb-0.5">
                                          {cfg.label}
                                        </p>
                                        <p
                                          className="text-sm font-black text-slate-800 leading-tight cursor-pointer hover:underline"
                                          onClick={() => navigate(`/players/${award.player_id}`)}
                                        >
                                          {award.player_name}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </RevealCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 rounded-3xl bg-gradient-to-r from-slate-700 via-slate-800 to-slate-900 text-white py-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h3 className="text-2xl font-bold mb-2 drop-shadow-md">Pratite nas</h3>
            <p className="text-gray-300 mb-8 drop-shadow-sm">Ostanite u kontaktu i pratite sve novosti turnira</p>

            <div className="flex justify-center gap-6 mb-8">
              <a
                href="https://web.facebook.com/p/Malonogometni-turnir-Podstrana-100063484029969/?_rdc=1&_rdr#"
                target="_blank" rel="noopener noreferrer"
                className="group bg-blue-600 hover:bg-blue-700 p-4 rounded-2xl transition-all duration-300 hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href="https://www.instagram.com/malonogometni_turnir_podstrana/"
                target="_blank" rel="noopener noreferrer"
                className="group bg-gradient-to-br from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 p-4 rounded-2xl transition-all duration-300 hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <Instagram className="w-6 h-6" />
              </a>
              <a
                href="https://www.tiktok.com/@malonogometni.tur"
                target="_blank" rel="noopener noreferrer"
                className="group bg-slate-800 hover:bg-slate-700 p-4 rounded-2xl transition-all duration-300 hover:scale-110 hover:-translate-y-1 shadow-xl"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.76 20.5a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.8-.26z"/>
                </svg>
              </a>
            </div>

            <div className="text-sm text-gray-400 border-t border-gray-600 pt-6">
              <p>&copy; {new Date().getFullYear()} Malonogometni Turnir Podstrana. Sva prava pridržana.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default PastWinners;
