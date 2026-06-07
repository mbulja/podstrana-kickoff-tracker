import React from 'react';
import Navigation from '../components/Navigation';
import { Trophy, Instagram } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

// Logo colours
const TEAL   = 'rgb(130,187,202)';
const ORANGE = 'rgb(245,138,102)';
const GREEN  = 'rgb(94,175,120)';

const TEAL_BG   = 'rgba(130,187,202,0.10)';
const ORANGE_BG = 'rgba(245,138,102,0.10)';
const GREEN_BG  = 'rgba(94,175,120,0.10)';

const TEAL_BORDER   = 'rgba(130,187,202,0.35)';
const ORANGE_BORDER = 'rgba(245,138,102,0.35)';
const GREEN_BORDER  = 'rgba(94,175,120,0.35)';

// Per-card wrapper that self-observes
const RevealCard = ({ children }: { children: React.ReactNode }) => {
  const ref = useScrollReveal<HTMLDivElement>({ threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
  return (
    <div ref={ref} className="reveal">
      {children}
    </div>
  );
};

const editionOf = (year: number) =>
  year <= 2019 ? year - 2006 : year - 2007;

type WinnerRow = {
  year: number;
  senior: string;
  veteran?: string | null;
  junior?: string | null;
};

const winners: WinnerRow[] = [
  { year: 2025, senior: 'NOVI IZBOR SPLIT WH', veteran: 'PODSTRANA', junior: 'KAVANA EMANUEL' },
  { year: 2024, senior: 'BILI 9 PRISKA MED',   veteran: 'PODSTRANA' },
  { year: 2023, senior: 'CESTOGRADNJA',         veteran: 'CB LEONARDA' },
  { year: 2022, senior: 'INEL',                 veteran: 'CB LEONARDA' },
  { year: 2021, senior: 'INEL',                 veteran: 'PODSTRANA' },
  { year: 2019, senior: 'CB FARAON',            veteran: 'SINTAKSA' },
  { year: 2018, senior: 'M CAFFE PODSTRANA',    veteran: 'PODSTRANA ATT SUZUKI' },
  { year: 2017, senior: 'MADUNIĆ BUS' },
  { year: 2016, senior: 'HERCEGOVAC VISOKO POTKROVLJE' },
  { year: 2015, senior: 'MADUNIĆ BUS' },
  { year: 2014, senior: 'GENOA HNS' },
  { year: 2013, senior: 'KONOBA ARGOLA' },
  { year: 2012, senior: 'VISOKO POTKROVLJE HERCEGOVAC' },
  { year: 2011, senior: 'ZLATKO CELENT' },
  { year: 2010, senior: 'SVETI JOSIP' },
  { year: 2009, senior: 'KONOBA DALMATINO' },
  { year: 2008, senior: 'PRAKTIKA' },
  { year: 2007, senior: 'GUJ SLIVNO' },
];

// Single winner tile
const WinnerTile = ({
  label,
  name,
  accent,
  accentBg,
  accentBorder,
}: {
  label: string;
  name: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
}) => (
  <div className="text-center flex flex-col items-center">
    {/* Label */}
    <div className="flex items-center gap-1.5 mb-3">
      <Trophy className="w-4 h-4" style={{ color: accent }} />
      <span className="text-sm font-bold" style={{ color: accent }}>{label}</span>
    </div>
    {/* Card */}
    <div
      className="w-full rounded-2xl p-5 border-2 flex flex-col items-center gap-2"
      style={{ background: accentBg, borderColor: accentBorder }}
    >
      <span className="text-3xl">🏆</span>
      <span className="font-black text-slate-800 text-sm sm:text-base leading-tight text-center">
        {name}
      </span>
    </div>
  </div>
);

const PastWinners = () => {
  const headerRef = useScrollReveal<HTMLDivElement>();

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-10 max-w-4xl">

        {/* Page header */}
        <div ref={headerRef} className="reveal text-center mb-12">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: 'rgba(245,138,102,0.12)', border: '2px solid rgba(245,138,102,0.3)' }}
          >
            <Trophy className="w-8 h-8" style={{ color: ORANGE }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">Hall of Fame</h1>
          <p className="text-slate-500">Prvaci Malonogometnog turnira Podstrana kroz sve godine</p>
        </div>

        {/* Year cards */}
        <div className="space-y-5">
          {winners.map((row) => {
            const edition = editionOf(row.year);
            const hasVet  = !!row.veteran;
            const hasJun  = !!row.junior;
            const cols    = hasJun ? 3 : hasVet ? 2 : 1;

            return (
              <RevealCard key={row.year}>
                <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">

                  {/* Year header */}
                  <div className="bg-slate-800 px-5 py-4 flex items-center justify-between">
                    <div className="flex items-baseline gap-3">
                      <span className="text-white font-black text-3xl sm:text-4xl tracking-tight">
                        {row.year}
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

                  {/* Winners grid */}
                  <div className={`p-5 grid gap-4 ${
                    cols === 3 ? 'sm:grid-cols-3' :
                    cols === 2 ? 'sm:grid-cols-2' :
                    'max-w-sm mx-auto'
                  }`}>
                    <WinnerTile
                      label="Seniori prvak"
                      name={row.senior}
                      accent={TEAL}
                      accentBg={TEAL_BG}
                      accentBorder={TEAL_BORDER}
                    />
                    {hasVet && (
                      <WinnerTile
                        label="Veterani prvak"
                        name={row.veteran!}
                        accent={GREEN}
                        accentBg={GREEN_BG}
                        accentBorder={GREEN_BORDER}
                      />
                    )}
                    {hasJun && (
                      <WinnerTile
                        label="Juniori prvak"
                        name={row.junior!}
                        accent={ORANGE}
                        accentBg={ORANGE_BG}
                        accentBorder={ORANGE_BORDER}
                      />
                    )}
                  </div>
                </div>
              </RevealCard>
            );
          })}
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
