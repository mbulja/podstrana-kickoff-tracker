import React, { useState } from 'react';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiClient } from '@/lib/api';
// api.public and api.admin both used in this component
import { Trophy, Plus, Trash2, Info, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// Searchable team select (same pattern as AdminAwards)
const TeamSearchSelect = ({
  teams, value, onChange, disabled,
}: {
  teams: any[]; value: string; onChange: (val: string) => void; disabled?: boolean;
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); setSearch(''); }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  React.useEffect(() => { if (open && inputRef.current) inputRef.current.focus(); }, [open]);

  const selected = teams.find(t => String(t.team_id) === value);
  const filtered = search
    ? teams.filter(t => t.team_name.toLowerCase().includes(search.toLowerCase()))
    : teams;

  return (
    <div ref={ref} className="relative flex-1">
      <button
        type="button"
        onClick={() => { if (!disabled) setOpen(o => !o); }}
        disabled={disabled}
        className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-left hover:border-gray-300 disabled:opacity-40 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span className={selected ? 'text-gray-800' : 'text-gray-400'}>
          {selected ? selected.team_name : '— Odaberi ekipu —'}
        </span>
        <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                ref={inputRef}
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Pretraži ekipu..."
                className="w-full pl-7 pr-2 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.map(t => (
              <button
                type="button"
                key={t.team_id}
                onClick={() => { onChange(String(t.team_id)); setOpen(false); setSearch(''); }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-blue-50 transition-colors ${String(t.team_id) === value ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-800'}`}
              >
                {t.team_name}
              </button>
            ))}
            {filtered.length === 0 && <div className="px-3 py-2 text-sm text-gray-400">Nema rezultata</div>}
          </div>
        </div>
      )}
    </div>
  );
};

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 2024 + 2 }, (_, i) => 2025 + i);

const AdminHallOfFame = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [year, setYear] = useState<number>(CURRENT_YEAR);

  // New entry form state
  const [newCategoryId, setNewCategoryId] = useState<string>('');
  const [newTeamId, setNewTeamId] = useState<string>('');
  const [newWinnerName, setNewWinnerName] = useState('');
  const [showForm, setShowForm] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => apiClient.get(api.admin.getCategories()),
  });

  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['adminHallOfFame', year],
    queryFn: () => apiClient.get(api.admin.getHallOfFameAdmin(year)),
    enabled: !!year,
  });

  // Teams for selected category (for new entry dropdown)
  const { data: teamsForCategory = [] } = useQuery({
    queryKey: ['teamsForHof', newCategoryId, year],
    queryFn: () => apiClient.get(api.admin.getPlayersByCategory(parseInt(newCategoryId), year)
      .replace('players-by-category', 'teams/available')
    ),
    enabled: false, // not used — we fetch differently below
  });

  // Fetch teams by category for the picker (public endpoint supports category_id + year)
  const { data: teamsByCat = {} } = useQuery({
    queryKey: ['hofTeamsByCat', year],
    queryFn: async () => {
      const cats = categories as any[];
      const entries = await Promise.all(
        cats.map(async c => {
          const teams = await apiClient.get(
            `${api.public.getTeams(c.category_id)}&year=${year}`
          );
          return [c.category_id, teams] as [number, any[]];
        })
      );
      return Object.fromEntries(entries);
    },
    enabled: (categories as any[]).length > 0 && !!year,
  });

  const upsertMutation = useMutation({
    mutationFn: (data: any) => apiClient.put(api.admin.upsertHallOfFame(), data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminHallOfFame', year] });
      queryClient.invalidateQueries({ queryKey: ['hallOfFame'] });
      toast({ title: 'Prvak spremenjen' });
      setShowForm(false);
      setNewCategoryId('');
      setNewTeamId('');
      setNewWinnerName('');
    },
    onError: () => toast({ title: 'Greška', variant: 'destructive' }),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ year, category_id }: any) =>
      apiClient.delete(api.admin.deleteHallOfFame(year, category_id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminHallOfFame', year] });
      queryClient.invalidateQueries({ queryKey: ['hallOfFame'] });
      toast({ title: 'Unos obrisan' });
    },
    onError: () => toast({ title: 'Greška', variant: 'destructive' }),
  });

  const handleTeamSelect = (teamId: string) => {
    setNewTeamId(teamId);
    const teams: any[] = (teamsByCat as any)[parseInt(newCategoryId)] ?? [];
    const team = teams.find(t => String(t.team_id) === teamId);
    if (team) setNewWinnerName(team.team_name);
  };

  const handleSave = () => {
    if (!newCategoryId || !newWinnerName.trim()) {
      toast({ title: 'Popuni sva polja', variant: 'destructive' });
      return;
    }
    upsertMutation.mutate({
      year,
      category_id: parseInt(newCategoryId),
      team_id: newTeamId ? parseInt(newTeamId) : null,
      winner_name: newWinnerName.trim().toUpperCase(),
    });
  };

  // Categories already entered for this year
  const enteredCategoryIds = new Set((entries as any[]).map((e: any) => e.category_id));
  const availableCategories = (categories as any[]).filter(c => !enteredCategoryIds.has(c.category_id));

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <div className="container mx-auto px-4 py-8 max-w-3xl">

        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-7 h-7 text-yellow-500" />
          <h1 className="text-2xl font-bold text-gray-800">Hall of Fame</h1>
        </div>

        <div className="flex items-start gap-2 mb-6 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-700">
            Upravljaj pobjednicima od 2025. godine. Stariji podaci (2007–2024) su fiksirani.
            Pobjednička ekipa bit će klikabilna u Hall of Fame stranici.
          </p>
        </div>

        {/* Year selector */}
        <div className="flex items-center gap-3 mb-6">
          <label className="text-sm font-medium text-gray-700">Sezona:</label>
          <select
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        {/* Current entries */}
        {isLoading ? (
          <div className="text-center py-8 text-gray-400">Učitavam...</div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-4">
            <div className="bg-slate-800 px-5 py-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-white/70" />
              <span className="text-white font-bold text-sm">Prvaci {year}</span>
            </div>

            {(entries as any[]).length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                Nema unesenih prvaka za {year}.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {(entries as any[]).map((entry: any) => (
                  <div key={entry.category_id} className="flex items-center gap-4 px-5 py-3">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
                        {entry.category_name}
                      </p>
                      <p className="font-bold text-gray-800">🏆 {entry.winner_name}</p>
                    </div>
                    <button
                      onClick={() => deleteMutation.mutate({ year: entry.year, category_id: entry.category_id })}
                      className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="Obriši"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add new entry */}
        {availableCategories.length > 0 && (
          <>
            {!showForm ? (
              <Button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Dodaj prvaka
              </Button>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                <h3 className="font-semibold text-gray-800 mb-4">Novi prvak — {year}</h3>

                <div className="space-y-3">
                  {/* Category */}
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">Kategorija</label>
                    <select
                      value={newCategoryId}
                      onChange={e => { setNewCategoryId(e.target.value); setNewTeamId(''); setNewWinnerName(''); }}
                      className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">— Odaberi kategoriju —</option>
                      {availableCategories.map(c => (
                        <option key={c.category_id} value={c.category_id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Team from DB (optional) */}
                  {newCategoryId && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                        Ekipa iz baze <span className="text-gray-300">(opcionalno — za klikabilni link)</span>
                      </label>
                      <TeamSearchSelect
                        teams={(teamsByCat as any)[parseInt(newCategoryId)] ?? []}
                        value={newTeamId}
                        onChange={handleTeamSelect}
                      />
                    </div>
                  )}

                  {/* Winner name (free text, auto-filled from team) */}
                  <div>
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide block mb-1">
                      Naziv prvaka
                    </label>
                    <input
                      value={newWinnerName}
                      onChange={e => setNewWinnerName(e.target.value)}
                      placeholder="Npr. NOVI IZBOR SPLIT WH"
                      className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button onClick={handleSave} disabled={upsertMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                    {upsertMutation.isPending ? 'Spremljem...' : 'Spremi'}
                  </Button>
                  <Button variant="outline" onClick={() => { setShowForm(false); setNewCategoryId(''); setNewTeamId(''); setNewWinnerName(''); }}>
                    Odustani
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminHallOfFame;
