import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AdminNavigation from '@/components/admin/AdminNavigation';
import AdminSeasonBanner from '@/components/admin/AdminSeasonBanner';
import { useAdminSeason } from '@/hooks/useAdminSeason';
import { useCategories } from '@/hooks/useCategories';
import { api, apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SearchableSelect from '@/components/admin/SearchableSelect';
import { Trophy, RefreshCw, Settings, Zap, Info } from 'lucide-react';
import ConnectorOverlay from '@/components/bracket/ConnectorOverlay';
import { computePrelimDisplayOrder, findLinkingPrelimMatch, propagateRoundLayouts, computeBracketConnections } from '@/components/bracket/prelimLinking';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://turnir-backend.onrender.com';

// Height of one cell at maximum density (admin cells need room for up to three
// stacked controls: whole-match picker, and a per-team dropdown for each slot)
const ROW_HEIGHT = 340;
// Fixed header row height so SVG connector spacer can match exactly
const HEADER_H = 40;

// Same color scheme as public BracketView
const STAGE: Record<string, { header: string; accent: string; colBg: string }> = {
  finale:     { header: 'bg-gradient-to-r from-yellow-400 to-amber-400 text-white border-yellow-300 shadow-md', accent: '#f59e0b', colBg: '#fffbeb' },
  polufinale: { header: 'bg-purple-600 text-white border-purple-500',  accent: '#a855f7', colBg: '#faf5ff' },
  cetvrт:     { header: 'bg-indigo-500 text-white border-indigo-400',  accent: '#6366f1', colBg: '#eef2ff' },
  osmina:     { header: 'bg-sky-500 text-white border-sky-400',        accent: '#0ea5e9', colBg: '#f0f9ff' },
  early:      { header: 'bg-slate-200 text-slate-700 border-slate-300', accent: '#94a3b8', colBg: '#f8fafc' },
  prelim:     { header: 'bg-orange-100 text-orange-700 border-orange-300', accent: '#fb923c', colBg: '#fff7ed' },
};

function getStage(fromEnd: number, isPrelim: boolean) {
  if (isPrelim) return STAGE.prelim;
  if (fromEnd === 0) return STAGE.finale;
  if (fromEnd === 1) return STAGE.polufinale;
  if (fromEnd === 2) return STAGE.cetvrт;
  if (fromEnd === 3) return STAGE.osmina;
  return STAGE.early;
}

interface BracketSlot {
  slot_id: number;
  round_number: number;
  position: number;
  team_id: number | null;
  team_name: string | null;
  match_id: number | null;
  slot_status: string;
  links_to_slot_id: number | null;
  match_status: string | null;
  current_minute: number | null;
  match_date: string | null;
  match_time: string | null;
  slot_score: number | null;
  slot_winner: boolean | null;
  slot_penalty: number | null;
  penalty_home: number | null;
  penalty_away: number | null;
}

interface BracketMatch {
  cell_number: number;
  slot_a: BracketSlot;
  slot_b: BracketSlot | null;
}

interface BracketRound {
  round_number: number;
  matches: BracketMatch[];
}

function getBracketPreview(n: number) {
  if (n < 2) return null;
  const fp2 = Math.pow(2, Math.floor(Math.log2(n)));
  if (n === fp2) return { type: 'perfect' as const, mainSize: n, byes: 0, prelimMatches: 0 };
  const np2 = fp2 * 2;
  const byes = np2 - n;
  const prelim = n - fp2;
  return prelim <= byes
    ? { type: 'preliminary' as const, mainSize: fp2, byes: 0, prelimMatches: prelim }
    : { type: 'byes' as const, mainSize: np2, byes, prelimMatches: 0 };
}

const roundLabel = (round: number, total: number, firstIsExtra: boolean, categoryName?: string) => {
  if (round === 1 && firstIsExtra) {
    if (categoryName === 'Seniori') return 'PRVO KOLO';
    if (categoryName === 'Mladi') return 'Pretkolo';
    return 'Preliminarna';
  }
  const fromEnd = total - round;
  if (fromEnd === 0) return 'Finale';
  if (fromEnd === 1) return 'Polufinale';
  if (fromEnd === 2) return 'Četvrtfinale';
  if (fromEnd === 3) return 'Osmina finala';
  return `${Math.pow(2, fromEnd)}. finala`;
};

const AdminBracket = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeYear, setActiveYear, tournaments } = useAdminSeason();
  const { data: categories = [] } = useCategories();
  const [activeCategory, setActiveCategory] = useState<number>(1);
  const activeCategoryName = (categories as any[]).find((c: any) => c.category_id === activeCategory)?.name;
  const [teamCount, setTeamCount] = useState<string>('');
  const [showSetup, setShowSetup] = useState(false);
  const [assignments, setAssignments] = useState<Record<number, number>>({});
  const [byeAssignments, setByeAssignments] = useState<Record<number, number>>({});
  const [linkAssignments, setLinkAssignments] = useState<Record<number, number>>({});
  const [walkoverDialog, setWalkoverDialog] = useState<{ slotIdA: number; teams: { id: number; name: string }[] } | null>(null);
  const [walkoverLoser, setWalkoverLoser] = useState<string>('');
  // How many bye cells the bracket requires (null = unknown / perfect bracket)
  const [expectedByes, setExpectedByes] = useState<number | null>(null);
  // Connector lines are drawn by measuring each card's actual rendered position
  // (ConnectorOverlay) rather than computed coordinates — robust regardless of
  // any row-height/centering subtlety.
  const bracketContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  // A connector may target either slot of a cell (e.g. two prelim winners
  // meeting, one linked to slot A, one to slot B) — register the SAME card
  // element under every slot_id it represents, so either lookup resolves it.
  const setCardRef = (...slotIds: (number | undefined)[]) => (el: HTMLDivElement | null) => {
    for (const slotId of slotIds) {
      if (slotId == null) continue;
      if (el) cardRefs.current.set(slotId, el);
      else cardRefs.current.delete(slotId);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) navigate('/admin/login');
  }, [navigate]);

  // Load/save expected byes per year+category in localStorage
  const byeMetaKey = `bracket-byes-${activeYear}-${activeCategory}`;
  useEffect(() => {
    const stored = localStorage.getItem(byeMetaKey);
    setExpectedByes(stored !== null ? parseInt(stored) : null);
  }, [byeMetaKey]);

  const { data: bracketData, isLoading, refetch } = useQuery<{ rounds: BracketRound[] }>({
    queryKey: ['bracket-slots-admin', activeYear, activeCategory],
    queryFn: () => activeYear
      ? apiClient.get(api.admin.getBracketSlots(activeYear, activeCategory))
      : Promise.resolve({ rounds: [] }),
    enabled: !!activeYear,
    refetchInterval: 10000,
  });

  const { data: unassignedMatches = [] } = useQuery({
    queryKey: ['unassigned-matches', activeYear, activeCategory],
    queryFn: () => activeYear
      ? apiClient.get(api.admin.getUnassignedMatches(activeYear, activeCategory))
      : Promise.resolve([]),
    enabled: !!activeYear,
    refetchInterval: 10000,
  });

  const { data: allTeams = [] } = useQuery({
    queryKey: ['teams-for-bye', activeYear, activeCategory],
    queryFn: () => activeYear
      ? apiClient.get(`${API_BASE_URL}/api/public/teams?category_id=${activeCategory}&year=${activeYear}`)
      : Promise.resolve([]),
    enabled: !!activeYear,
  });

  const hasBracket = (bracketData?.rounds?.length ?? 0) > 0;
  const totalRounds = bracketData?.rounds?.length ?? 0;
  const bracketPreview = teamCount && parseInt(teamCount) > 1 ? getBracketPreview(parseInt(teamCount)) : null;

  // Count current bye cells in round 1
  const byeCellCount = bracketData?.rounds[0]?.matches.filter(
    m => m.slot_b?.slot_status === 'bye' || m.slot_b?.slot_status === 'bye_done'
  ).length ?? 0;

  // Preliminary round exists when round 1 has fewer cells than round 2 — which prelim
  // cell feeds which round-2 cell is an explicit admin choice (linkPrelimCell), not a
  // fixed rule, so reorder both rounds for display: linked pairs first (lined up
  // with their actual source row(s)), then unlinked cells after.
  const firstRoundIsExtra = totalRounds > 1 && (bracketData?.rounds[0]?.matches.length ?? 0) < (bracketData?.rounds[1]?.matches.length ?? 0);
  const prelimMatches = firstRoundIsExtra ? bracketData!.rounds[0].matches : [];
  const mainMatches = firstRoundIsExtra ? bracketData!.rounds[1].matches : [];
  const { prelimOrder, mainOrder, linkedCount, mainRowSpans, mainRowCenters, prelimRowCenters, mainPairIndices } = firstRoundIsExtra
    ? computePrelimDisplayOrder(prelimMatches, mainMatches)
    : { prelimOrder: [], mainOrder: [], linkedCount: 0, mainRowSpans: [] as number[], mainRowCenters: [] as number[], prelimRowCenters: [] as number[], mainPairIndices: [] as [number, number][] };

  // Anchor height to the densest round — avoids tiny cells when round 1 is a small
  // preliminary. A two-prelim-merge cell in round 2 spans 2 row-height units, so its
  // round's true height is the sum of mainRowSpans, not just its cell count.
  const mainRowUnitTotal = mainRowSpans.reduce((s, x) => s + x, 0);
  const maxMatchCount = Math.max(...(bracketData?.rounds?.map(r => r.matches.length) ?? [1]), mainRowUnitTotal);
  const totalHeight = maxMatchCount * ROW_HEIGHT;

  // A two-prelim-merge cell makes round-2 taller than a uniform layout would —
  // every round AFTER it must inherit that extra height too (its merge cell is
  // taller, centered between its real children), or connector lines miss their
  // target once rounds downstream render at a uniform height that no longer
  // matches where round-2's rows actually ended up. Propagate round-2's real
  // spans/centers through every later round via the same backend pairing.
  const roundMatchCounts = firstRoundIsExtra ? bracketData!.rounds.slice(1).map(r => r.matches.length) : [];
  const roundLayouts = firstRoundIsExtra
    ? propagateRoundLayouts(mainRowSpans, mainRowCenters, roundMatchCounts, mainPairIndices)
    : [];

  const displayRounds: BracketRound[] = (bracketData?.rounds ?? []).map((round, idx) => {
    if (!firstRoundIsExtra) return round;
    if (idx === 0) return { ...round, matches: prelimOrder };
    if (idx === 1) return { ...round, matches: mainOrder };
    return round;
  });
  const connectorLinks = computeBracketConnections(displayRounds, firstRoundIsExtra);
  const colorForRound = (roundNumber: number) => {
    const isPrelimSrc = roundNumber === 1 && firstRoundIsExtra;
    return getStage(totalRounds - roundNumber, isPrelimSrc).accent;
  };
  // Each prelim cell links to a SPECIFIC slot (A or B) of a target cell — two
  // different prelim cells may each link to a different slot of the SAME
  // target cell, meaning their winners meet directly with nobody waiting.
  const linkedTargetSlotIds = new Set(prelimMatches.map(m => m.slot_a.links_to_slot_id).filter((id): id is number => !!id));
  const availableLinkTargets: { slotId: number; cellNumber: number; isSecondPrelim: boolean }[] = [];
  for (const m of mainMatches) {
    if (!m.slot_a.team_id && !m.slot_a.match_id && !linkedTargetSlotIds.has(m.slot_a.slot_id)) {
      availableLinkTargets.push({ slotId: m.slot_a.slot_id, cellNumber: m.cell_number, isSecondPrelim: !!m.slot_b && linkedTargetSlotIds.has(m.slot_b.slot_id) });
    }
    if (m.slot_b && !m.slot_b.team_id && !m.slot_b.match_id && !linkedTargetSlotIds.has(m.slot_b.slot_id)) {
      availableLinkTargets.push({ slotId: m.slot_b.slot_id, cellNumber: m.cell_number, isSecondPrelim: linkedTargetSlotIds.has(m.slot_a.slot_id) });
    }
  }

  const createStructureMutation = useMutation({
    mutationFn: () => apiClient.post(api.admin.createBracketStructure(), {
      tournament_year: activeYear,
      category_id: activeCategory,
      team_count: parseInt(teamCount),
    }),
    onSuccess: (data: any) => {
      const requiredByes: number = data.byes ?? 0;
      // Persist so the counter survives page refresh
      localStorage.setItem(byeMetaKey, String(requiredByes));
      setExpectedByes(requiredByes);
      const desc = data.type === 'byes'
        ? `Moraš označiti točno ${requiredByes} bye ćelija — ukupno ${data.mainSize / 2} ćelija`
        : data.type === 'preliminary'
        ? `${data.prelimMatches} preliminarnih utakmica + ${data.mainSize / 2} ćelija`
        : `${data.mainSize / 2} ćelija, nema bye mjesta`;
      toast({ title: 'Struktura kostura kreirana', description: desc });
      setShowSetup(false);
      setTeamCount('');
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const syncMutation = useMutation({
    mutationFn: () => apiClient.post(
      `${API_BASE_URL}/api/admin/bracket-slots/sync?year=${activeYear}&category_id=${activeCategory}`, {}
    ),
    onSuccess: (data: any) => {
      toast({ title: 'Sinkronizacija završena', description: data.message });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: () => toast({ title: 'Greška', description: 'Sinkronizacija nije uspjela.', variant: 'destructive' }),
  });

  const assignMutation = useMutation({
    mutationFn: ({ slotId, matchId }: { slotId: number; matchId: number }) =>
      apiClient.post(api.admin.assignMatchToCell(), { slot_id: slotId, match_id: matchId }),
    onSuccess: (_, { slotId }) => {
      toast({ title: 'Utakmica dodijeljena ćeliji' });
      setAssignments(prev => { const n = { ...prev }; delete n[slotId]; return n; });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
      queryClient.invalidateQueries({ queryKey: ['unassigned-matches'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const clearMatchMutation = useMutation({
    mutationFn: (slotId: number) =>
      apiClient.post(api.admin.clearMatchFromCell(), { slot_id: slotId }),
    onSuccess: () => {
      toast({ title: 'Utakmica uklonjena — možeš dodijeliti novu' });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
      queryClient.invalidateQueries({ queryKey: ['unassigned-matches'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const clearTeamMutation = useMutation({
    mutationFn: (slotId: number) =>
      apiClient.post(api.admin.clearTeamFromSlot(), { slot_id: slotId }),
    onSuccess: () => {
      toast({ title: 'Ekipa uklonjena — možeš dodijeliti novu' });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const toggleByeMutation = useMutation({
    mutationFn: (slotIdA: number) =>
      apiClient.post(api.admin.toggleByeCell(), { slot_id_a: slotIdA }),
    onSuccess: (data: any) => {
      toast({ title: data.message });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const slotWalkoverMutation = useMutation({
    mutationFn: ({ slotIdA, loserTeamId }: { slotIdA: number; loserTeamId: number }) =>
      apiClient.post(api.admin.slotWalkover(), { slot_id_a: slotIdA, loser_team_id: loserTeamId }),
    onSuccess: () => {
      toast({ title: 'Predaja evidentirana', description: 'Pobjednik automatski prolazi u sljedeće kolo.' });
      setWalkoverDialog(null);
      setWalkoverLoser('');
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
      queryClient.invalidateQueries({ queryKey: ['unassigned-matches'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const assignByeTeamMutation = useMutation({
    mutationFn: ({ slotId, teamId }: { slotId: number; teamId: number }) =>
      apiClient.post(api.admin.assignTeamToSlot(), { slot_id: slotId, team_id: teamId }),
    onSuccess: (_, { slotId }) => {
      toast({ title: 'Bye ekipa dodijeljena — automatski napreduje u sljedeće kolo' });
      setByeAssignments(prev => { const n = { ...prev }; delete n[slotId]; return n; });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const linkPrelimMutation = useMutation({
    mutationFn: ({ prelimSlotId, targetSlotId }: { prelimSlotId: number; targetSlotId: number }) =>
      apiClient.post(api.admin.linkPrelimCell(), { prelim_slot_id: prelimSlotId, target_slot_id: targetSlotId }),
    onSuccess: (_, { prelimSlotId }) => {
      toast({ title: 'Pretkolo povezano s ćelijom prvog kola.' });
      setLinkAssignments(prev => { const n = { ...prev }; delete n[prelimSlotId]; return n; });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const unlinkPrelimMutation = useMutation({
    mutationFn: (prelimSlotId: number) =>
      apiClient.post(api.admin.unlinkPrelimCell(), { prelim_slot_id: prelimSlotId }),
    onSuccess: () => {
      toast({ title: 'Veza uklonjena.' });
      queryClient.invalidateQueries({ queryKey: ['bracket-slots-admin'] });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const handleAssign = (slotId: number) => {
    const matchId = assignments[slotId];
    if (!matchId) return;
    assignMutation.mutate({ slotId, matchId });
  };

  const handleByeAssign = (slotId: number) => {
    const teamId = byeAssignments[slotId];
    if (!teamId) return;
    assignByeTeamMutation.mutate({ slotId, teamId });
  };

  const handleLink = (prelimSlotId: number) => {
    const targetSlotId = linkAssignments[prelimSlotId];
    if (!targetSlotId) return;
    linkPrelimMutation.mutate({ prelimSlotId, targetSlotId });
  };

  const formatMatchOption = (m: any) => {
    const teams = m.teams?.join(' vs ') ?? `Utakmica #${m.match_id}`;
    const date = m.match_date ? ` · ${new Date(m.match_date).toLocaleDateString('hr-HR')}` : ' · bez datuma';
    return `${teams}${date}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNavigation />
      <AdminSeasonBanner activeYear={activeYear} tournaments={tournaments} onYearChange={setActiveYear} />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Kostur — sezona {activeYear}</h1>
            <p className="text-gray-500 mt-1 text-sm">
              1. Kreiraj strukturu → 2. Označi bye pozicije → 3. Dodijeli utakmice → 4. Pobjednici automatski napreduju
            </p>

            {/* Bye progress tracker */}
            {hasBracket && expectedByes !== null && expectedByes > 0 && (
              <div className={`mt-2 inline-flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium border ${
                byeCellCount === expectedByes
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : byeCellCount > expectedByes
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              }`}>
                <span>
                  {byeCellCount === expectedByes && '✓ Slobodni prolazi: '}
                  {byeCellCount < expectedByes && '⚡ Slobodni prolazi: '}
                  {byeCellCount > expectedByes && '⚠ Previše oznaka: '}
                  <strong>{byeCellCount} / {expectedByes}</strong>
                </span>
                {/* Progress dots */}
                <span className="flex gap-1">
                  {Array.from({ length: expectedByes }, (_, i) => (
                    <span key={i} className={`w-2.5 h-2.5 rounded-full ${
                      i < byeCellCount
                        ? byeCellCount > expectedByes ? 'bg-red-400' : 'bg-amber-400'
                        : 'bg-gray-200'
                    }`} />
                  ))}
                </span>
                {byeCellCount === expectedByes && <span className="text-green-600">— sve označeno!</span>}
                {byeCellCount < expectedByes && (
                  <span className="text-amber-500">— još {expectedByes - byeCellCount} preostaje</span>
                )}
                {byeCellCount > expectedByes && (
                  <span className="text-red-500">— ukloni {byeCellCount - expectedByes}</span>
                )}
              </div>
            )}
            {hasBracket && expectedByes === 0 && (
              <p className="text-green-600 text-sm mt-1 font-medium">✓ Savršen kostur — nema bye mjesta</p>
            )}

            {/* Prelim link progress tracker */}
            {hasBracket && firstRoundIsExtra && (
              <div className={`mt-2 inline-flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium border ${
                linkedCount === prelimMatches.length
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-orange-50 border-orange-200 text-orange-700'
              }`}>
                <span>
                  {linkedCount === prelimMatches.length ? '✓ Povezano pretkolo: ' : '🔗 Povezano pretkolo: '}
                  <strong>{linkedCount} / {prelimMatches.length}</strong>
                </span>
                <span className="flex gap-1">
                  {Array.from({ length: prelimMatches.length }, (_, i) => (
                    <span key={i} className={`w-2.5 h-2.5 rounded-full ${i < linkedCount ? 'bg-orange-400' : 'bg-gray-200'}`} />
                  ))}
                </span>
                {linkedCount === prelimMatches.length
                  ? <span className="text-green-600">— sve povezano!</span>
                  : <span className="text-orange-500">— još {prelimMatches.length - linkedCount} preostaje</span>}
              </div>
            )}
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-1" /> Osvježi
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending || !hasBracket}
            >
              <Zap className="w-4 h-4 mr-1" />
              {syncMutation.isPending ? 'Sinkroniziram...' : 'Sinkroniziraj pobjednike'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowSetup(!showSetup)}>
              <Settings className="w-4 h-4 mr-1" />
              {hasBracket ? 'Regeneriraj strukturu' : 'Kreiraj strukturu'}
            </Button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
          {(categories as any[]).map((cat: any) => (
            <button
              key={cat.category_id}
              onClick={() => { setActiveCategory(cat.category_id); setAssignments({}); setByeAssignments({}); setLinkAssignments({}); }}
              className={`px-5 py-2 rounded-md text-sm font-medium transition-all ${
                activeCategory === cat.category_id
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 inline mr-1.5" />
              {cat.name}
            </button>
          ))}
        </div>

        {/* Setup panel */}
        {showSetup && (
          <Card className="mb-6 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="text-blue-800 text-lg">Kreiraj strukturu kostura</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-4 flex-wrap">
                <div>
                  <Label className="text-blue-700">Broj prijavljenih ekipa</Label>
                  <Input
                    type="number" min="2" max="128"
                    value={teamCount}
                    onChange={e => setTeamCount(e.target.value)}
                    placeholder="npr. 31"
                    className="w-32 mt-1"
                  />
                  {bracketPreview && (
                    <p className="text-xs text-blue-600 mt-1">
                      {bracketPreview.type === 'byes' && (
                        <>→ Kostur {bracketPreview.mainSize} · {bracketPreview.mainSize / 2} ćelija · <strong>{bracketPreview.byes} slobodnih prolaza</strong> za označiti</>
                      )}
                      {bracketPreview.type === 'preliminary' && (
                        <>→ Kostur {bracketPreview.mainSize} · <strong>{bracketPreview.prelimMatches} preliminarna</strong> utakmica</>
                      )}
                      {bracketPreview.type === 'perfect' && (
                        <>→ Savršen kostur · {bracketPreview.mainSize} mjesta</>
                      )}
                    </p>
                  )}
                </div>
                <Button
                  onClick={() => createStructureMutation.mutate()}
                  disabled={!teamCount || parseInt(teamCount) < 2 || createStructureMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Zap className="w-4 h-4 mr-1" />
                  {createStructureMutation.isPending ? 'Kreiranje...' : 'Kreiraj strukturu'}
                </Button>
                <Button variant="outline" onClick={() => setShowSetup(false)}>Odustani</Button>
              </div>
              <div className="mt-3 p-3 bg-white rounded-lg border border-blue-100 text-sm text-blue-700">
                <Info className="w-4 h-4 inline mr-1" />
                Nakon kreiranja, klikni <strong>⚡ Označi slobodan prolaz</strong> na ćelijama nositelja koji trebaju bye. Zatim dodijeli utakmice ostalim ćelijama.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Bracket display */}
        {isLoading ? (
          <div className="text-center py-16 text-gray-400">Učitavanje...</div>
        ) : !hasBracket ? (
          <Card className="border-dashed border-2 border-gray-200">
            <CardContent className="py-20 text-center">
              <Trophy className="w-14 h-14 mx-auto text-gray-200 mb-4" />
              <p className="text-xl font-semibold text-gray-500 mb-2">Kostur nije kreiran</p>
              <p className="text-gray-400 text-sm mb-6">Klikni "Kreiraj strukturu" i unesi broj prijavljenih ekipa</p>
              <Button onClick={() => setShowSetup(true)}>Kreiraj strukturu</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto pb-4">
            <div className="relative flex min-w-max items-start px-2 pt-2" ref={bracketContainerRef}>
              <ConnectorOverlay
                containerRef={bracketContainerRef}
                cardRefs={cardRefs}
                links={connectorLinks}
                colorForRound={colorForRound}
                measureKey={bracketData}
              />
              {displayRounds.map((round, roundIdx) => {
                const isFirstRound = round.round_number === 1;
                const isLastRound = round.round_number === totalRounds;
                const isPrelim = isFirstRound && firstRoundIsExtra;
                // Round right after the preliminary round: cells the admin has linked
                // to a prelim cell wait for that prelim's winner; the rest are pure
                // direct-entry cells (no prelim feed at all).
                const isExpansionRound = round.round_number === 2 && firstRoundIsExtra;
                // Round-2 and every round after it inherit round-2's real layout
                // (propagateRoundLayouts) once a two-prelim-merge cell exists anywhere
                // below them — their cells are no longer uniformly spaced.
                const isCascadeRound = firstRoundIsExtra && round.round_number >= 2;
                const cascadeLayout = isCascadeRound ? roundLayouts[round.round_number - 2] : undefined;
                const fromEnd = totalRounds - round.round_number;
                const scheme = getStage(fromEnd, isPrelim);

                const matchCount = round.matches.length;
                // The pretkolo column is shorter than the shared totalHeight (it has
                // fewer cells than the main-bracket round) — give it its own natural
                // height (ROW_HEIGHT per cell).
                const ownColumnHeight = isPrelim
                  ? Math.max(matchCount, mainRowUnitTotal + 1) * ROW_HEIGHT
                  : isCascadeRound
                  ? mainRowUnitTotal * ROW_HEIGHT
                  : totalHeight;
                const uniformCellHeight = isPrelim ? ROW_HEIGHT : totalHeight / matchCount;

                return (
                  <React.Fragment key={round.round_number}>
                    {/* Round column */}
                    <div className="flex flex-col items-center" style={{ width: '280px' }}>
                      {/* Header — fixed height to align SVG connector spacer */}
                      <div style={{ height: `${HEADER_H}px` }} className="flex items-center justify-center w-full px-2">
                        <div className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${scheme.header}`}>
                          {isLastRound && <Trophy className="w-3 h-3 inline mr-1" />}
                          {roundLabel(round.round_number, totalRounds, firstRoundIsExtra, activeCategoryName)}
                        </div>
                      </div>

                      {/* Cells column with subtle background tint */}
                      <div
                        className={isPrelim ? 'relative w-full rounded-lg' : 'flex flex-col w-full rounded-lg overflow-hidden'}
                        style={{ height: `${ownColumnHeight}px`, backgroundColor: scheme.colBg }}
                      >
                        {round.matches.map((match, matchIdx) => {
                          const cellHeight = isPrelim
                            ? ROW_HEIGHT
                            : cascadeLayout ? cascadeLayout.spans[matchIdx] * ROW_HEIGHT : uniformCellHeight;
                          const slotA = match.slot_a;
                          const slotB = match.slot_b;
                          const isAssigned = !!slotA?.match_id;
                          const isByeCell = slotB?.slot_status === 'bye' || slotB?.slot_status === 'bye_done';
                          const isByeDone = slotB?.slot_status === 'bye_done';
                          const isLive = slotA?.match_status === 'uživo';
                          const isDone = slotA?.match_status === 'odigrano';
                          const canToggleBye = isFirstRound && !isAssigned && !slotA?.team_id;
                          // Round-2 slots: each may independently be linked from a different prelim cell
                          // (two prelim winners can be made to meet directly, one per slot).
                          const linkingPrelimMatchA = isExpansionRound ? findLinkingPrelimMatch(prelimMatches, slotA.slot_id) : undefined;
                          const linkingPrelimMatchB = isExpansionRound && slotB ? findLinkingPrelimMatch(prelimMatches, slotB.slot_id) : undefined;
                          const isLinkTarget = !!linkingPrelimMatchA || !!linkingPrelimMatchB;
                          // Prelim cell's own chosen target (if already linked) — could be either slot of the target cell.
                          const linkedTargetMatch = isPrelim
                            ? mainMatches.find(m => m.slot_a.slot_id === slotA.links_to_slot_id || m.slot_b?.slot_id === slotA.links_to_slot_id)
                            : undefined;
                          // Whole-match picker: only while NEITHER slot has been individually
                          // seeded yet — once one side is set directly, finish the cell the same way.
                          const showMatchAssignUI = (isFirstRound || (isExpansionRound && !isLinkTarget))
                            && !isAssigned && !isByeCell && !slotA?.team_id && !slotB?.team_id;
                          const pendingMatchAssignment = assignments[slotA?.slot_id];
                          const pendingByeAssignment = byeAssignments[slotA?.slot_id];
                          // Any round-2 slot that isn't itself a prelim link target can be seeded
                          // directly with a single team — whether it's waiting for a linked prelim's
                          // winner, or simply being filled in one side at a time on a pure direct-entry cell.
                          const needsWaitingTeamA = isExpansionRound && !linkingPrelimMatchA && !isAssigned && !slotA?.team_id;
                          const needsWaitingTeamB = isExpansionRound && !linkingPrelimMatchB && !isAssigned && !slotB?.team_id;
                          const pendingWaitingAssignmentA = byeAssignments[slotA?.slot_id];
                          const pendingWaitingAssignmentB = byeAssignments[slotB?.slot_id];
                          const pendingLinkAssignment = linkAssignments[slotA?.slot_id];

                          return (
                            <div
                              key={match.cell_number}
                              style={isPrelim
                                ? { position: 'absolute', top: `${((prelimRowCenters[matchIdx] ?? matchIdx + 0.5) - 0.5) * ROW_HEIGHT}px`, height: `${cellHeight}px`, width: '100%' }
                                : { height: `${cellHeight}px` }}
                              className="relative flex items-center px-1"
                            >
                              {/* Phase label — absolutely positioned (out of flow) so it doesn't shift the
                                  row below out of vertical center (the connector lines target the exact box center) */}
                              <div className="absolute top-1 left-9 text-[10px] font-semibold uppercase tracking-wide text-gray-300">
                                {roundLabel(round.round_number, totalRounds, firstRoundIsExtra, activeCategoryName)}
                              </div>
                              {/* Cell number badge */}
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mr-1 ${
                                isByeDone ? 'bg-amber-400 text-white' :
                                isByeCell ? 'bg-amber-200 text-amber-700' :
                                isLive    ? 'bg-red-500 text-white' :
                                isDone    ? 'bg-green-500 text-white' :
                                isAssigned ? 'text-white' : 'bg-gray-200 text-gray-500'
                              }`}
                              style={isAssigned && !isByeCell && !isByeDone && !isLive && !isDone ? { backgroundColor: scheme.accent } : {}}>
                                {match.cell_number}
                              </div>

                              {/* Match card */}
                              <div
                                ref={setCardRef(slotA.slot_id, slotB?.slot_id)}
                                className={`flex-1 mb-3 rounded-xl overflow-hidden shadow-sm ${
                                  isLive    ? 'shadow-red-100 shadow-md ring-2 ring-red-400' :
                                  isDone    ? 'ring-1 ring-green-200' :
                                  isByeCell ? 'ring-1 ring-amber-300' :
                                  isAssigned ? 'ring-1' : 'ring-1 ring-dashed ring-gray-200'
                                }`}
                                style={{
                                  borderLeft: `3px solid ${
                                    isLive ? '#f87171' :
                                    isDone ? '#86efac' :
                                    isByeCell ? '#f59e0b' :
                                    scheme.accent
                                  }`,
                                  ...(isAssigned && !isByeCell && !isLive && !isDone ? { '--tw-ring-color': scheme.accent } as React.CSSProperties : {}),
                                }}
                              >
                                {/* Status bar */}
                                {isLive && (
                                  <div className="bg-red-500 text-white text-xs font-bold px-3 py-1 flex items-center gap-1">
                                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                                    LIVE {slotA?.current_minute ? `${slotA.current_minute}′` : ''}
                                  </div>
                                )}
                                {isDone && !isByeCell && (
                                  <div className="bg-green-500 text-white text-xs px-3 py-1">✓ Završeno</div>
                                )}
                                {isAssigned && !isLive && !isDone && !isByeCell && (
                                  <div className="text-xs px-3 py-1 flex items-center justify-between" style={{ color: scheme.accent, backgroundColor: `${scheme.accent}18` }}>
                                    <span>Zakazano{slotA?.match_date ? ` · ${new Date(slotA.match_date).toLocaleDateString('hr-HR')}` : ''}</span>
                                    <button
                                      className="ml-2 underline opacity-70 hover:opacity-100 text-red-500"
                                      onClick={() => clearMatchMutation.mutate(slotA?.slot_id)}
                                      disabled={clearMatchMutation.isPending}
                                    >
                                      Promijeni utakmicu
                                    </button>
                                  </div>
                                )}
                                {isByeCell && (
                                  <div className="bg-amber-100 text-amber-700 text-xs px-3 py-1 font-semibold flex items-center justify-between">
                                    <span>⚡ Slobodan prolaz</span>
                                    {canToggleBye && (
                                      <button
                                        className="text-amber-500 hover:text-red-500 ml-2 text-xs underline"
                                        onClick={() => toggleByeMutation.mutate(slotA?.slot_id)}
                                      >
                                        Ukloni
                                      </button>
                                    )}
                                  </div>
                                )}
                                {!isLive && !isDone && !isAssigned && !isByeCell && (
                                  <div className="bg-gray-50 text-gray-400 text-xs px-3 py-1">Čeka se</div>
                                )}

                                {/* Teams */}
                                {isByeCell ? (
                                  <div className="px-3 py-2 bg-white">
                                    <span className={`text-sm ${slotA?.team_name ? 'font-medium text-gray-800' : 'text-gray-400 italic'}`}>
                                      {slotA?.team_name ?? 'TBD'}
                                    </span>
                                  </div>
                                ) : (
                                  <>
                                    <div className={`flex items-center justify-between px-3 py-2 border-b border-gray-100 ${slotA?.slot_winner ? 'bg-green-50' : 'bg-white'}`}>
                                      <span className={`text-sm truncate ${
                                        slotA?.team_name ? (slotA?.slot_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800') : 'text-gray-400 italic'
                                      }`}>
                                        {slotA?.team_name ?? (linkingPrelimMatchA ? `⏳ Čeka pobjednika pretkola #${linkingPrelimMatchA.cell_number}` : 'TBD')}
                                      </span>
                                      {slotA?.team_id && !isAssigned && !isLive && !isDone && (
                                        <button className="text-[10px] text-red-400 hover:text-red-600 ml-1 shrink-0"
                                          onClick={() => clearTeamMutation.mutate(slotA.slot_id)}>×</button>
                                      )}
                                      {(isLive || isDone) && slotA?.slot_score !== null && slotA?.slot_score !== undefined && (
                                        <div className="flex items-center gap-1 shrink-0 ml-2">
                                          <span className={`text-lg font-black tabular-nums ${slotA?.slot_winner ? 'text-green-600' : 'text-gray-600'}`}>
                                            {slotA.slot_score}
                                          </span>
                                          {isDone && slotA?.slot_penalty !== null && slotA?.slot_penalty !== undefined && (
                                            <span className="text-xs font-bold text-blue-500 tabular-nums">({slotA.slot_penalty})</span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                    <div className={`flex items-center justify-between px-3 py-2 ${slotB?.slot_winner ? 'bg-green-50' : 'bg-white'}`}>
                                      <span className={`text-sm truncate ${
                                        slotB?.team_name ? (slotB?.slot_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800') : 'text-gray-400 italic'
                                      }`}>
                                        {slotB?.team_name ?? (linkingPrelimMatchB ? `⏳ Čeka pobjednika pretkola #${linkingPrelimMatchB.cell_number}` : 'TBD')}
                                      </span>
                                      {slotB?.team_id && !isAssigned && !isLive && !isDone && (
                                        <button className="text-[10px] text-red-400 hover:text-red-600 ml-1 shrink-0"
                                          onClick={() => clearTeamMutation.mutate(slotB!.slot_id)}>×</button>
                                      )}
                                      {(isLive || isDone) && slotB?.slot_score !== null && slotB?.slot_score !== undefined && (
                                        <div className="flex items-center gap-1 shrink-0 ml-2">
                                          <span className={`text-lg font-black tabular-nums ${slotB?.slot_winner ? 'text-green-600' : 'text-gray-600'}`}>
                                            {slotB.slot_score}
                                          </span>
                                          {isDone && slotB?.slot_penalty !== null && slotB?.slot_penalty !== undefined && (
                                            <span className="text-xs font-bold text-blue-500 tabular-nums">({slotB.slot_penalty})</span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </>
                                )}

                                {/* Assign match dropdown (round 1, or pure direct-entry cells right after pretkolo) */}
                                {showMatchAssignUI && (
                                  <div className="border-t border-dashed p-2 bg-gray-50">
                                    <SearchableSelect
                                      items={unassignedMatches as any[]}
                                      getId={(m: any) => m.match_id}
                                      getLabel={(m: any) => formatMatchOption(m)}
                                      value={pendingMatchAssignment}
                                      onSelect={(id) => setAssignments(prev => ({ ...prev, [slotA?.slot_id]: id }))}
                                      placeholder="Dodijeli utakmicu..."
                                      searchPlaceholder="Pretraži utakmice..."
                                      emptyText="Nema dostupnih utakmica."
                                      triggerClassName="h-7 text-xs px-2"
                                    />
                                    {pendingMatchAssignment && (
                                      <Button size="sm" className="w-full h-6 text-xs mt-1"
                                        style={{ backgroundColor: scheme.accent }}
                                        onClick={() => handleAssign(slotA?.slot_id)}
                                        disabled={assignMutation.isPending}>
                                        Potvrdi
                                      </Button>
                                    )}
                                    {slotA?.team_id && slotB?.team_id && (
                                      <button
                                        className="w-full text-xs mt-1 py-0.5 border border-dashed rounded transition-colors text-orange-600 hover:text-orange-800 border-orange-300 hover:bg-orange-50"
                                        onClick={() => {
                                          setWalkoverLoser('');
                                          setWalkoverDialog({
                                            slotIdA: slotA.slot_id,
                                            teams: [
                                              { id: slotA.team_id!, name: slotA.team_name ?? `Ekipa ${slotA.team_id}` },
                                              { id: slotB.team_id!, name: slotB.team_name ?? `Ekipa ${slotB.team_id}` },
                                            ],
                                          });
                                        }}
                                      >
                                        🏳 Predaja (W/O)
                                      </button>
                                    )}
                                    {isFirstRound && (() => {
                                      const byesFull = expectedByes !== null && byeCellCount >= expectedByes;
                                      return (
                                        <button
                                          className={`w-full text-xs mt-1 py-0.5 border border-dashed rounded transition-colors ${
                                            byesFull
                                              ? 'text-gray-400 border-gray-200 cursor-not-allowed bg-gray-50'
                                              : 'text-amber-600 hover:text-amber-800 border-amber-300 hover:bg-amber-50'
                                          }`}
                                          onClick={() => !byesFull && toggleByeMutation.mutate(slotA?.slot_id)}
                                          disabled={toggleByeMutation.isPending || byesFull}
                                          title={byesFull ? `Već si označio svih ${expectedByes} slobodnih prolaza` : ''}
                                        >
                                          {byesFull ? `⚡ Popunjeno (${expectedByes}/${expectedByes})` : '⚡ Označi kao slobodan prolaz'}
                                        </button>
                                      );
                                    })()}
                                  </div>
                                )}

                                {/* Predaja (W/O) for any round — shown when both teams set but no match */}
                                {!isFirstRound && !isAssigned && !isByeCell && slotA?.team_id && slotB?.team_id && (
                                  <div className="border-t border-dashed p-2 bg-gray-50">
                                    <button
                                      className="w-full text-xs py-0.5 border border-dashed rounded transition-colors text-orange-600 hover:text-orange-800 border-orange-300 hover:bg-orange-50"
                                      onClick={() => {
                                        setWalkoverLoser('');
                                        setWalkoverDialog({
                                          slotIdA: slotA.slot_id,
                                          teams: [
                                            { id: slotA.team_id!, name: slotA.team_name ?? `Ekipa ${slotA.team_id}` },
                                            { id: slotB.team_id!, name: slotB.team_name ?? `Ekipa ${slotB.team_id}` },
                                          ],
                                        });
                                      }}
                                    >
                                      🏳 Predaja (W/O)
                                    </button>
                                  </div>
                                )}

                                {/* Assign bye team */}
                                {isByeCell && !slotA?.team_id && (
                                  <div className="border-t border-dashed p-2 bg-amber-50">
                                    <Select
                                      onValueChange={v => setByeAssignments(prev => ({ ...prev, [slotA?.slot_id]: parseInt(v) }))}
                                      value={pendingByeAssignment?.toString() ?? ''}
                                    >
                                      <SelectTrigger className="h-7 text-xs border-amber-200">
                                        <SelectValue placeholder="Odaberi bye ekipu..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {(allTeams as any[]).map((t: any) => (
                                          <SelectItem key={t.team_id} value={t.team_id.toString()}>
                                            {t.team_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {pendingByeAssignment && (
                                      <Button size="sm"
                                        className="w-full h-6 text-xs mt-1 bg-amber-500 hover:bg-amber-600"
                                        onClick={() => handleByeAssign(slotA?.slot_id)}
                                        disabled={assignByeTeamMutation.isPending}>
                                        Potvrdi slobodan prolaz
                                      </Button>
                                    )}
                                  </div>
                                )}

                                {/* Assign waiting team on whichever slot is NOT itself a prelim link target */}
                                {needsWaitingTeamA && (
                                  <div className="border-t border-dashed p-2 bg-orange-50">
                                    {!isLinkTarget && (
                                      <p className="text-[10px] font-semibold text-orange-600 uppercase tracking-wide mb-1">Ekipa 1 (gornje mjesto)</p>
                                    )}
                                    <Select
                                      onValueChange={v => setByeAssignments(prev => ({ ...prev, [slotA?.slot_id]: parseInt(v) }))}
                                      value={pendingWaitingAssignmentA?.toString() ?? ''}
                                    >
                                      <SelectTrigger className="h-7 text-xs border-orange-200">
                                        <SelectValue placeholder={isLinkTarget ? 'Odaberi ekipu koja čeka...' : 'Odaberi ekipu...'} />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {(allTeams as any[]).map((t: any) => (
                                          <SelectItem key={t.team_id} value={t.team_id.toString()}>
                                            {t.team_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {pendingWaitingAssignmentA && (
                                      <Button size="sm"
                                        className="w-full h-6 text-xs mt-1 bg-orange-500 hover:bg-orange-600"
                                        onClick={() => handleByeAssign(slotA?.slot_id)}
                                        disabled={assignByeTeamMutation.isPending}>
                                        {isLinkTarget ? 'Potvrdi — čeka pobjednika pretkola' : 'Potvrdi ekipu'}
                                      </Button>
                                    )}
                                  </div>
                                )}
                                {needsWaitingTeamB && (
                                  <div className="border-t border-dashed p-2 bg-orange-50">
                                    {!isLinkTarget && (
                                      <p className="text-[10px] font-semibold text-orange-600 uppercase tracking-wide mb-1">Ekipa 2 (donje mjesto)</p>
                                    )}
                                    <Select
                                      onValueChange={v => setByeAssignments(prev => ({ ...prev, [slotB?.slot_id]: parseInt(v) }))}
                                      value={pendingWaitingAssignmentB?.toString() ?? ''}
                                    >
                                      <SelectTrigger className="h-7 text-xs border-orange-200">
                                        <SelectValue placeholder={isLinkTarget ? 'Odaberi ekipu koja čeka...' : 'Odaberi ekipu...'} />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {(allTeams as any[]).map((t: any) => (
                                          <SelectItem key={t.team_id} value={t.team_id.toString()}>
                                            {t.team_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    {pendingWaitingAssignmentB && (
                                      <Button size="sm"
                                        className="w-full h-6 text-xs mt-1 bg-orange-500 hover:bg-orange-600"
                                        onClick={() => handleByeAssign(slotB?.slot_id)}
                                        disabled={assignByeTeamMutation.isPending}>
                                        {isLinkTarget ? 'Potvrdi — čeka pobjednika pretkola' : 'Potvrdi ekipu'}
                                      </Button>
                                    )}
                                  </div>
                                )}

                                {/* Link prelim cell to a chosen round-2 cell (admin choice, drawn via the row-aligned connector) */}
                                {isPrelim && (
                                  <div className="border-t border-dashed p-2 bg-orange-50">
                                    {linkedTargetMatch ? (
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-orange-700 font-semibold">→ Ćelija #{linkedTargetMatch.cell_number} prvog kola</span>
                                        <button
                                          className="text-orange-500 hover:text-red-500 underline shrink-0 ml-2"
                                          onClick={() => unlinkPrelimMutation.mutate(slotA.slot_id)}
                                          disabled={unlinkPrelimMutation.isPending}
                                        >
                                          Ukloni vezu
                                        </button>
                                      </div>
                                    ) : (
                                      <>
                                        <Select
                                          onValueChange={v => setLinkAssignments(prev => ({ ...prev, [slotA?.slot_id]: parseInt(v) }))}
                                          value={pendingLinkAssignment?.toString() ?? ''}
                                        >
                                          <SelectTrigger className="h-7 text-xs border-orange-200">
                                            <SelectValue placeholder="Poveži s ćelijom prvog kola..." />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {availableLinkTargets.map(t => (
                                              <SelectItem key={t.slotId} value={t.slotId.toString()}>
                                                Ćelija #{t.cellNumber}{t.isSecondPrelim ? ' — sastaju se dva pobjednika pretkola' : ''}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                        {pendingLinkAssignment && (
                                          <Button size="sm"
                                            className="w-full h-6 text-xs mt-1 bg-orange-500 hover:bg-orange-600"
                                            onClick={() => handleLink(slotA.slot_id)}
                                            disabled={linkPrelimMutation.isPending}>
                                            Potvrdi vezu
                                          </Button>
                                        )}
                                      </>
                                    )}
                                  </div>
                                )}

                                {/* Winner trophy on finale */}
                                {isLastRound && isDone && (slotA?.slot_winner || slotB?.slot_winner) && (
                                  <div className="bg-gradient-to-r from-yellow-400 to-amber-400 text-white text-xs font-bold px-3 py-1.5 text-center">
                                    🏆 {slotA?.slot_winner ? slotA?.team_name : slotB?.team_name}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* Legend */}
        {hasBracket && (
          <div className="mt-6 flex flex-wrap gap-4 text-xs text-gray-500 border-t pt-4">
            <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-gray-200 inline-block" /> Prazna ćelija</span>
            <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full inline-block" style={{ backgroundColor: STAGE.osmina.accent }} /> Ćelija s utakmicom (boja = runda)</span>
            <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-amber-400 inline-block" /> Slobodan prolaz</span>
            <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-green-500 inline-block" /> Završena utakmica</span>
            <span className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full bg-red-500 animate-pulse inline-block" /> LIVE</span>
          </div>
        )}
      </div>

      {/* Walkover dialog — single shared instance outside the bracket scroll */}
      <AlertDialog open={!!walkoverDialog} onOpenChange={open => { if (!open) { setWalkoverDialog(null); setWalkoverLoser(''); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Predaja (W/O)</AlertDialogTitle>
            <AlertDialogDescription>
              Odaberi ekipu koja predaje. Drugoj ekipi biti će upisana pobjeda 3:0 bez golova, i automatski prolazi dalje.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4 space-y-2">
            {walkoverDialog?.teams.map(team => (
              <button
                key={team.id}
                type="button"
                onClick={() => setWalkoverLoser(team.id.toString())}
                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-colors ${
                  walkoverLoser === team.id.toString()
                    ? 'border-orange-400 bg-orange-50 font-semibold text-orange-700'
                    : 'border-gray-200 hover:border-gray-400'
                }`}
              >
                {team.name} — predaje
              </button>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setWalkoverLoser('')}>Odustani</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (walkoverDialog && walkoverLoser) {
                  slotWalkoverMutation.mutate({ slotIdA: walkoverDialog.slotIdA, loserTeamId: parseInt(walkoverLoser) });
                }
              }}
              disabled={!walkoverLoser || slotWalkoverMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {slotWalkoverMutation.isPending ? 'Sprema se...' : 'Potvrdi predaju'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminBracket;
