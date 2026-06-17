import React, { useState } from 'react';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import { Trophy, Target, Star, Shield, Info, Search, UserRound, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const AWARD_TYPES = [
  { type: 'best_scorer',     label: 'Najbolji strijelac', Icon: Target, color: '#b45309', bg: 'rgba(234,179,8,0.1)' },
  { type: 'best_player',     label: 'Najbolji igrač',    Icon: Star,   color: '#b45309', bg: 'rgba(234,179,8,0.1)' },
  { type: 'best_goalkeeper', label: 'Najbolji golman',   Icon: Shield, color: '#4338ca', bg: 'rgba(99,102,241,0.08)' },
];

const YEARS = [2025, 2026];

interface PickerState {
  categoryId: number;
  awardType: string;
  players: any[];
  currentValue: string;
}

const AdminAwards = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [picker, setPicker] = useState<PickerState | null>(null);
  const [search, setSearch] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => apiClient.get(api.admin.getCategories()),
  });

  const { data: allAwards = [] } = useQuery({
    queryKey: ['adminAwards', year],
    queryFn: () => apiClient.get(api.admin.getAwards(year)),
    enabled: !!year,
  });

  const categoryIds: number[] = (categories as any[]).map(c => c.category_id);

  const { data: playersByCategory = {} } = useQuery<Record<number, any[]>>({
    queryKey: ['adminPlayersByCategories', categoryIds, year],
    queryFn: async () => {
      const entries = await Promise.all(
        categoryIds.map(async (cid) => {
          const players = await apiClient.get(api.admin.getPlayersByCategory(cid, year));
          return [cid, players] as [number, any[]];
        })
      );
      return Object.fromEntries(entries);
    },
    enabled: categoryIds.length > 0 && !!year,
  });

  const setAwardMutation = useMutation({
    mutationFn: ({ category_id, award_type, player_id }: any) =>
      apiClient.put(api.admin.setAward(), { category_id, year, award_type, player_id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAwards', year] });
      queryClient.invalidateQueries({ queryKey: ['playerCareer'] });
      toast({ title: 'Nagrada ažurirana' });
    },
    onError: () => {
      toast({ title: 'Greška', description: 'Nije moguće ažurirati nagradu.', variant: 'destructive' });
    },
  });

  const getAwardWinner = (categoryId: number, awardType: string): string => {
    const award = (allAwards as any[]).find(
      a => Number(a.category_id) === categoryId && a.award_type === awardType
    );
    return award ? String(award.player_id) : '';
  };

  const getPlayerName = (players: any[], playerId: string) => {
    if (!playerId) return null;
    const p = players.find(pl => String(pl.player_id) === playerId);
    return p ? `${p.first_name} ${p.last_name}` : null;
  };

  const openPicker = (categoryId: number, awardType: string, players: any[]) => {
    setSearch('');
    setPicker({ categoryId, awardType, players, currentValue: getAwardWinner(categoryId, awardType) });
  };

  const handleSelect = (playerId: string) => {
    if (!picker) return;
    setAwardMutation.mutate({
      category_id: picker.categoryId,
      award_type: picker.awardType,
      player_id: playerId === '' ? null : parseInt(playerId),
    });
    setPicker(null);
  };

  const filteredPlayers = picker
    ? (search
        ? picker.players.filter(p =>
            `${p.first_name} ${p.last_name} ${p.team_name}`.toLowerCase().includes(search.toLowerCase())
          )
        : picker.players)
    : [];

  const pickerAwardLabel = picker
    ? AWARD_TYPES.find(a => a.type === picker.awardType)?.label
    : '';

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <div className="container mx-auto px-4 py-8 max-w-3xl">

        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-7 h-7 text-yellow-500" />
          <h1 className="text-2xl font-bold text-gray-800">Nagrade sezone</h1>
        </div>

        <div className="flex items-start gap-2 mb-6 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-700">
            Odaberi godinu i dodijeli nagrade za svaku kategoriju. Klikni na red da odabereš igrača.
          </p>
        </div>

        {/* Year selector */}
        <div className="flex items-center gap-3 mb-8">
          <label className="text-sm font-medium text-gray-700">Sezona:</label>
          <select
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {YEARS.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* One card per category */}
        <div className="space-y-4">
          {(categories as any[]).map(cat => {
            const players: any[] = (playersByCategory as Record<number, any[]>)[cat.category_id] ?? [];
            return (
              <div key={cat.category_id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-white/70" />
                  <span className="text-white font-bold text-sm">{cat.name}</span>
                  {players.length === 0 && (
                    <span className="ml-auto text-xs text-white/40">Nema igrača za {year}</span>
                  )}
                </div>

                <div className="divide-y divide-gray-100">
                  {AWARD_TYPES.map(({ type, label, Icon, color, bg }) => {
                    const winnerId = getAwardWinner(cat.category_id, type);
                    const winnerName = getPlayerName(players, winnerId);
                    const noPlayers = players.length === 0;

                    return (
                      <button
                        key={type}
                        type="button"
                        disabled={noPlayers}
                        onClick={() => openPicker(cat.category_id, type, players)}
                        className="w-full flex items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <div
                          className="flex items-center gap-1.5 min-w-[160px] text-sm font-semibold rounded-full px-3 py-1 shrink-0"
                          style={{ background: bg, color }}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          {label}
                        </div>

                        <div className="flex-1 flex items-center gap-2">
                          {winnerName ? (
                            <>
                              <UserRound className="w-4 h-4 text-green-600 shrink-0" />
                              <span className="font-semibold text-gray-800 text-sm">{winnerName}</span>
                            </>
                          ) : (
                            <span className="text-gray-400 text-sm italic">— Nema dobitnika —</span>
                          )}
                        </div>

                        <span className="text-xs text-gray-400 shrink-0">Promijeni →</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Player picker dialog */}
      <Dialog open={!!picker} onOpenChange={(open) => { if (!open) setPicker(null); }}>
        <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base">{pickerAwardLabel}</DialogTitle>
          </DialogHeader>

          {/* Search */}
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pretraži po imenu ili ekipi..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Player list */}
          <div className="overflow-y-auto flex-1 -mx-6 px-6">
            {/* Clear selection */}
            <button
              type="button"
              onClick={() => handleSelect('')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors mb-1 ${
                picker?.currentValue === ''
                  ? 'bg-gray-100 font-semibold text-gray-700'
                  : 'text-gray-400 hover:bg-gray-50'
              }`}
            >
              <X className="w-3.5 h-3.5" />
              Ukloni dobitnika
            </button>

            <div className="border-t border-gray-100 pt-1 space-y-0.5">
              {filteredPlayers.map(p => {
                const isSelected = picker?.currentValue === String(p.player_id);
                return (
                  <button
                    key={p.player_id}
                    type="button"
                    onClick={() => handleSelect(String(p.player_id))}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <UserRound className={`w-4 h-4 shrink-0 ${isSelected ? 'text-blue-500' : 'text-gray-300'}`} />
                    <span>{p.first_name} {p.last_name}</span>
                    <span className="ml-auto text-xs text-gray-400 font-normal">{p.team_name}</span>
                  </button>
                );
              })}
              {filteredPlayers.length === 0 && (
                <div className="py-6 text-center text-sm text-gray-400">Nema rezultata</div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100">
            <Button variant="outline" className="w-full" onClick={() => setPicker(null)}>
              Odustani
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAwards;
