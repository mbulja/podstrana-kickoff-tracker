import React, { useState, useEffect, useRef } from 'react';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
import { Trophy, Target, Star, Shield, Info, ChevronDown, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AWARD_TYPES = [
  { type: 'best_scorer',     label: 'Najbolji strijelac', Icon: Target, color: '#b45309', bg: 'rgba(234,179,8,0.1)' },
  { type: 'best_player',     label: 'Najbolji igrač',    Icon: Star,   color: '#b45309', bg: 'rgba(234,179,8,0.1)' },
  { type: 'best_goalkeeper', label: 'Najbolji golman',   Icon: Shield, color: '#4338ca', bg: 'rgba(99,102,241,0.08)' },
];

const YEARS = [2025, 2026];

// Searchable player select component
const PlayerSearchSelect = ({
  players,
  value,
  onChange,
  disabled,
}: {
  players: any[];
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const selectedPlayer = players.find(p => String(p.player_id) === value);
  const filtered = search
    ? players.filter(p =>
        `${p.first_name} ${p.last_name} ${p.team_name}`.toLowerCase().includes(search.toLowerCase())
      )
    : players;

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={ref} className="relative flex-1">
      <button
        type="button"
        onClick={() => { if (!disabled) setOpen(o => !o); }}
        disabled={disabled}
        className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-left focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40 hover:border-gray-300 transition-colors"
      >
        <span className={selectedPlayer ? 'text-gray-800' : 'text-gray-400'}>
          {selectedPlayer
            ? `${selectedPlayer.first_name} ${selectedPlayer.last_name} (${selectedPlayer.team_name})`
            : '— Nema dobitnika —'}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          {/* Search input */}
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                ref={inputRef}
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pretraži igrača..."
                className="w-full pl-7 pr-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-52 overflow-y-auto">
            <button
              type="button"
              onClick={() => handleSelect('')}
              className="w-full text-left px-3 py-2 text-sm text-gray-400 hover:bg-gray-50 transition-colors"
            >
              — Nema dobitnika —
            </button>
            {filtered.map(p => (
              <button
                type="button"
                key={p.player_id}
                onClick={() => handleSelect(String(p.player_id))}
                className={`w-full text-left px-3 py-2 text-sm transition-colors hover:bg-blue-50 ${
                  String(p.player_id) === value ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-800'
                }`}
              >
                {p.first_name} {p.last_name}
                <span className="text-gray-400 font-normal ml-1">({p.team_name})</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-sm text-gray-400">Nema rezultata</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const AdminAwards = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [year, setYear] = useState<number>(new Date().getFullYear());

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

  const playerQueries = useQuery({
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

  const playersByCategory: Record<number, any[]> = playerQueries.data ?? {};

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

  const handleChange = (categoryId: number, awardType: string, value: string) => {
    setAwardMutation.mutate({
      category_id: categoryId,
      award_type: awardType,
      player_id: value === '' ? null : parseInt(value),
    });
  };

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
            Odaberi godinu i dodijeli nagrade za svaku kategoriju. Nagrade se automatski prikazuju
            kao bedževi na stranici igrača. Možeš pretraživati igrača po imenu ili ekipi.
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
            const players: any[] = playersByCategory[cat.category_id] ?? [];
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
                  {AWARD_TYPES.map(({ type, label, Icon, color, bg }) => (
                    <div key={type} className="flex items-center gap-4 px-5 py-3">
                      <div
                        className="flex items-center gap-1.5 min-w-[160px] text-sm font-semibold rounded-full px-3 py-1 shrink-0"
                        style={{ background: bg, color }}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {label}
                      </div>

                      <PlayerSearchSelect
                        players={players}
                        value={getAwardWinner(cat.category_id, type)}
                        onChange={val => handleChange(cat.category_id, type, val)}
                        disabled={players.length === 0}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminAwards;
