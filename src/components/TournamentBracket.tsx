import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, apiClient } from '../lib/api';
import { useCategories } from '@/hooks/useCategories';
import { useTournamentSeason } from '@/context/TournamentSeasonContext';
import BracketView from './bracket/BracketView';

const TournamentBracket = () => {
  const [activeCategory, setActiveCategory] = useState(1);
  const navigate = useNavigate();

  const { selectedYear } = useTournamentSeason();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  // Fetch new bracket-slots data
  const { data: bracketSlots, isLoading } = useQuery({
    queryKey: ['bracket-slots-public', activeCategory, selectedYear],
    queryFn: () => selectedYear
      ? apiClient.get(api.public.getBracketSlots(selectedYear, activeCategory))
      : Promise.resolve({ rounds: [] }),
    enabled: !categoriesLoading && selectedYear !== null,
    refetchInterval: 8000,
    staleTime: 0,
  });

  const rounds = bracketSlots?.rounds ?? [];
  const currentCategory = categories.find((c: any) => c.category_id === activeCategory);

  const handleMatchClick = (matchId: number) => {
    navigate(`/matches/${matchId}`);
  };

  if (categoriesLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-full">

      {/* ── Category tabs ── */}
      <div className="flex justify-center mb-6">
        <div className="bg-white border-2 border-slate-200 p-1 rounded-xl flex flex-wrap justify-center gap-1 shadow-sm">
          {categories.map((cat: any) => {
            const isActive = activeCategory === cat.category_id;
            return (
              <button
                key={cat.category_id}
                onClick={() => setActiveCategory(cat.category_id)}
                className="flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                style={
                  isActive
                    ? { background: 'rgb(130,187,202)', color: '#fff', boxShadow: '0 2px 8px rgba(130,187,202,0.4)' }
                    : { color: '#64748b' }
                }
              >
                <Trophy className="w-3.5 h-3.5" />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Bracket card ── */}
      <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm bg-white">
        {/* header bar */}
        <div className="bg-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-white/60" />
            <span className="text-white font-bold text-sm">{currentCategory?.name}</span>
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full ml-1"
              style={{ background: 'rgba(130,187,202,0.2)', color: 'rgb(130,187,202)' }}
            >
              Sezona {selectedYear}
            </span>
          </div>
          {rounds.length > 0 && (
            <span className="text-xs text-white/50 hidden sm:block">
              {rounds.length} {rounds.length === 1 ? 'kolo' : rounds.length < 5 ? 'kola' : 'kola'} · klikni utakmicu za detalje
            </span>
          )}
        </div>

        {/* mobile scroll hint */}
        {rounds.length > 0 && (
          <div
            className="sm:hidden flex items-center justify-center gap-1.5 py-2 text-xs font-medium"
            style={{ background: 'rgba(130,187,202,0.08)', color: 'rgb(80,140,160)' }}
          >
            <span>←</span>
            <span>Klizaj za prikaz svih kola</span>
            <span>→</span>
          </div>
        )}

        <div className="p-3 sm:p-6">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[rgb(130,187,202)]" />
            </div>
          ) : (
            <BracketView rounds={rounds} onMatchClick={handleMatchClick} categoryName={currentCategory?.name} />
          )}
        </div>
      </div>

    </div>
  );
};

export default TournamentBracket;
