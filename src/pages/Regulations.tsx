import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Navigation from '../components/Navigation';
import { api, apiClient } from '@/lib/api';
import { FileText, Trophy } from 'lucide-react';

const TEAL = 'rgb(130,187,202)';

const CATEGORIES = [
  { id: 'seniori', label: 'Seniori', field: 'reg_seniori' as const },
  { id: 'mladi',   label: 'Mladi',   field: 'reg_mladi'   as const },
  { id: 'veterani',label: 'Veterani',field: 'reg_veterani' as const },
];

const Regulations = () => {
  const [activeCategory, setActiveCategory] = useState('seniori');

  const { data: tournaments = [], isLoading } = useQuery<any[]>({
    queryKey: ['public-tournaments'],
    queryFn: () => apiClient.get(api.public.getTournaments()),
  });

  // Use the latest tournament that has any regulations text
  const tournament = tournaments.find(t =>
    t.reg_seniori || t.reg_mladi || t.reg_veterani
  ) ?? tournaments[0];

  const activeCat = CATEGORIES.find(c => c.id === activeCategory)!;
  const text: string = tournament?.[activeCat.field] ?? '';

  // Render text as structured articles if it contains "ČLANAK"
  const renderText = (raw: string) => {
    if (!raw) return null;
    const lines = raw.split('\n');
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-3" />;
      if (/^ČLANAK\s+\d+\.?/.test(trimmed)) {
        return (
          <h3 key={i} className="font-bold mt-5 mb-1" style={{ color: 'rgb(20,40,80)' }}>
            {trimmed}
          </h3>
        );
      }
      if (/^[A-ZČĆŽŠĐ\s]+:$/.test(trimmed) || /^[0-9]+\.\s+[A-ZČĆŽŠĐ]/.test(trimmed)) {
        return <p key={i} className="font-semibold text-gray-700 mt-3 mb-1">{trimmed}</p>;
      }
      return <p key={i} className="text-gray-600 leading-relaxed">{trimmed}</p>;
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation />

      {/* Hero */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgb(20,40,80) 0%, rgb(10,25,60) 100%)' }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgb(130,187,202) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgb(245,138,102) 0%, transparent 50%)' }} />
        <div className="container mx-auto px-4 py-16 text-center relative z-10">
          <p className="text-sm font-semibold uppercase tracking-widest mb-4" style={{ color: 'rgb(130,187,202)' }}>Turnir Podstrana</p>
          <h1 className="text-5xl font-black text-white mb-4">Propozicije natjecanja</h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'rgb(180,210,220)' }}>
            Službena pravila i propozicije za sve kategorije
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Category tabs */}
        <div className="flex justify-center mb-10">
          <div className="bg-white border-2 border-slate-200 p-1 rounded-xl flex gap-1 shadow-sm">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200"
                style={activeCategory === cat.id
                  ? { background: TEAL, color: '#fff', boxShadow: '0 2px 8px rgba(130,187,202,0.4)' }
                  : { color: '#64748b' }
                }
              >
                <Trophy className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-gray-400">Učitavanje...</div>
        ) : !text ? (
          <div className="text-center py-20">
            <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-400">Propozicije za ovu kategoriju još nisu objavljene.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
            {/* Header bar */}
            <div className="px-8 py-5 flex items-center gap-3" style={{ background: 'linear-gradient(90deg, rgb(20,40,80), rgb(30,60,120))' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'rgb(245,138,102)' }}>
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white text-lg">
                  Propozicije — {activeCat.label}
                </h2>
                {tournament?.year && (
                  <p className="text-xs" style={{ color: 'rgb(130,187,202)' }}>
                    Sezona {tournament.year}
                  </p>
                )}
              </div>
            </div>

            {/* Accent line */}
            <div className="h-1" style={{ background: 'linear-gradient(90deg, rgb(130,187,202), rgb(245,138,102))' }} />

            {/* Content */}
            <div className="px-8 py-10 text-sm">
              {renderText(text)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Regulations;
