import React, { useState, useEffect } from 'react';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import { ArrowUp, ArrowDown, Save, Trophy, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const AdminTopScorers = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [localOrder, setLocalOrder] = useState<any[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => apiClient.get(api.admin.getCategories()),
  });

  useEffect(() => {
    if ((categories as any[]).length > 0 && !activeCategory) {
      const seniori = (categories as any[]).find(c =>
        c.name.toLowerCase().includes('seniori') || c.name.toLowerCase().includes('senior')
      );
      setActiveCategory((seniori || (categories as any[])[0]).category_id);
    }
  }, [categories, activeCategory]);

  const { data: scorers = [], isLoading } = useQuery({
    queryKey: ['adminTopScorers', activeCategory, year],
    queryFn: () => apiClient.get(api.admin.getTopScorersByCategory(activeCategory!, year)),
    enabled: !!activeCategory,
  });

  useEffect(() => {
    if ((scorers as any[]).length > 0) {
      setLocalOrder((scorers as any[]).map(s => ({
        ...s,
        goals: parseInt(s.goals) || 0,
      })));
      setHasChanges(false);
    } else {
      setLocalOrder([]);
      setHasChanges(false);
    }
  }, [scorers]);

  const canMoveUp = (index: number) => {
    if (index === 0) return false;
    return localOrder[index].goals === localOrder[index - 1].goals;
  };

  const canMoveDown = (index: number) => {
    if (index === localOrder.length - 1) return false;
    return localOrder[index].goals === localOrder[index + 1].goals;
  };

  const moveUp = (index: number) => {
    if (!canMoveUp(index)) return;
    const newOrder = [...localOrder];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    setLocalOrder(newOrder);
    setHasChanges(true);
  };

  const moveDown = (index: number) => {
    if (!canMoveDown(index)) return;
    const newOrder = [...localOrder];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    setLocalOrder(newOrder);
    setHasChanges(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const rankings = localOrder.map((scorer, idx) => ({
        player_id: scorer.player_id,
        tiebreak_position: idx,
      }));
      return apiClient.put(api.admin.updateScorerTiebreaks(), {
        category_id: activeCategory,
        year,
        rankings,
      });
    },
    onSuccess: () => {
      toast({ title: 'Poredak spremenjen', description: 'Tiebreak poredak je uspješno spremenjen.' });
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ['adminTopScorers'] });
      queryClient.invalidateQueries({ queryKey: ['topScorers'] });
    },
    onError: () => {
      toast({ title: 'Greška', description: 'Nije moguće spasiti poredak.', variant: 'destructive' });
    },
  });

  const years = [2025, 2026];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-7 h-7 text-yellow-500" />
          <h1 className="text-2xl font-bold text-gray-800">Poredak strijelaca</h1>
        </div>

        <div className="flex items-start gap-2 mb-6 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-700">
            Koristite strelice za ručno raspoređivanje strijelaca koji imaju isti broj golova.
            Strelice su aktivne samo između susjednih igrača s jednakim brojem pogodaka.
            Igrači označeni žutom bojom su u neriješenom stanju.
          </p>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {(categories as any[]).map(cat => (
            <button
              key={cat.category_id}
              onClick={() => {
                setActiveCategory(cat.category_id);
                setHasChanges(false);
              }}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                activeCategory === cat.category_id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Year selector */}
        <div className="flex items-center gap-3 mb-6">
          <label className="text-sm font-medium text-gray-700">Sezona:</label>
          <select
            value={year}
            onChange={e => {
              setYear(parseInt(e.target.value));
              setHasChanges(false);
            }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Scorers list */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-400">Učitavam...</div>
        ) : localOrder.length === 0 ? (
          <div className="text-center py-12 text-gray-400">Nema strijelaca za odabrane parametre.</div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 shadow-sm">
            {localOrder.map((scorer, idx) => {
              const upActive = canMoveUp(idx);
              const downActive = canMoveDown(idx);
              const inTie = upActive || downActive;

              return (
                <div
                  key={scorer.player_id}
                  className={`flex items-center gap-3 px-4 py-3 border-b border-gray-100 last:border-b-0 transition-colors ${
                    inTie ? 'bg-yellow-50' : ''
                  }`}
                >
                  {/* Position badge */}
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                      inTie ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {idx + 1}
                  </div>

                  {/* Player info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm">
                      {scorer.first_name} {scorer.last_name}
                    </p>
                    <p className="text-xs text-gray-400">{scorer.team_name}</p>
                  </div>

                  {/* Goals badge */}
                  <div
                    className={`text-xl font-black px-2 min-w-[2.5rem] text-center ${
                      inTie ? 'text-yellow-600' : 'text-blue-600'
                    }`}
                  >
                    {scorer.goals}
                  </div>

                  {/* Arrows */}
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      onClick={() => moveUp(idx)}
                      disabled={!upActive}
                      title={upActive ? 'Pomakni gore' : ''}
                      className={`p-1 rounded transition-colors ${
                        upActive
                          ? 'text-blue-600 hover:bg-blue-100 cursor-pointer'
                          : 'text-gray-200 cursor-not-allowed'
                      }`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveDown(idx)}
                      disabled={!downActive}
                      title={downActive ? 'Pomakni dolje' : ''}
                      className={`p-1 rounded transition-colors ${
                        downActive
                          ? 'text-blue-600 hover:bg-blue-100 cursor-pointer'
                          : 'text-gray-200 cursor-not-allowed'
                      }`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={!hasChanges || saveMutation.isPending}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? 'Spremljem...' : 'Spremi poredak'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminTopScorers;
