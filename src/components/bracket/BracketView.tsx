import React, { useRef } from 'react';
import { Trophy } from 'lucide-react';
import ConnectorOverlay from './ConnectorOverlay';
import { computePrelimDisplayOrder, findLinkingPrelimMatch, propagateRoundLayouts, computeBracketConnections } from './prelimLinking';

interface BracketSlot {
  slot_id: number;
  round_number: number;
  position: number;
  team_id: number | null;
  team_name: string | null;
  match_id: number | null;
  slot_status: string;
  links_to_slot_id?: number | null;
  match_status: string | null;
  current_minute: number | null;
  slot_score: number | null;
  slot_winner: boolean | null;
  slot_penalty: number | null;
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

interface BracketViewProps {
  rounds: BracketRound[];
  onMatchClick?: (matchId: number) => void;
  categoryName?: string;
}

// Color per round stage. fromEnd = distance from the final (0 = finale, 1 = semi, ...)
const STAGE: Record<string, { header: string; accent: string; colBg: string }> = {
  finale:   { header: 'bg-gradient-to-r from-yellow-400 to-amber-400 text-white border-yellow-300 shadow-md', accent: '#f59e0b', colBg: '#fffbeb' },
  polufinale: { header: 'bg-purple-600 text-white border-purple-500',   accent: '#a855f7', colBg: '#faf5ff' },
  cetvrт:   { header: 'bg-indigo-500 text-white border-indigo-400',    accent: '#6366f1', colBg: '#eef2ff' },
  osmina:   { header: 'bg-sky-500 text-white border-sky-400',          accent: '#0ea5e9', colBg: '#f0f9ff' },
  early:    { header: 'bg-slate-200 text-slate-700 border-slate-300',  accent: '#94a3b8', colBg: '#f8fafc' },
  prelim:   { header: 'bg-orange-100 text-orange-700 border-orange-300', accent: '#fb923c', colBg: '#fff7ed' },
};

function getStage(fromEnd: number, isPrelim: boolean) {
  if (isPrelim) return STAGE.prelim;
  if (fromEnd === 0) return STAGE.finale;
  if (fromEnd === 1) return STAGE.polufinale;
  if (fromEnd === 2) return STAGE.cetvrт;
  if (fromEnd === 3) return STAGE.osmina;
  return STAGE.early;
}

const roundName = (round: number, total: number, firstRoundIsExtra: boolean, categoryName?: string) => {
  if (round === 1 && firstRoundIsExtra) {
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

const MatchCard: React.FC<{
  match: BracketMatch;
  isLast: boolean;
  accentColor: string;
  onClick?: (matchId: number) => void;
  linkingPrelimMatchA?: BracketMatch;
  linkingPrelimMatchB?: BracketMatch;
}> = ({ match, isLast, accentColor, onClick, linkingPrelimMatchA, linkingPrelimMatchB }) => {
  const { slot_a, slot_b } = match;
  const isLive = slot_a?.match_status === 'uživo';
  const isDone = slot_a?.match_status === 'odigrano';
  const isBye = slot_b?.slot_status === 'bye' || slot_b?.slot_status === 'bye_done';
  const hasScore = isDone || isLive;
  const clickable = !!slot_a?.match_id && !isBye;

  if (isBye) {
    return (
      <div className="w-52 rounded-xl border border-amber-200 bg-amber-50 overflow-hidden"
           style={{ borderLeft: `3px solid #f59e0b` }}>
        <div className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1">
          ⚡ Slobodan prolaz
        </div>
        <div className="px-3 py-2.5">
          <span className="text-sm font-medium text-gray-800">
            {slot_a?.team_name ?? 'TBD'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-52 rounded-xl overflow-hidden transition-all duration-200 select-none
        ${clickable ? 'cursor-pointer hover:scale-[1.02] hover:shadow-lg' : ''}
        ${isLive
          ? 'shadow-red-200 shadow-md ring-2 ring-red-400'
          : isDone
          ? 'shadow-sm ring-1 ring-green-200'
          : 'shadow-sm ring-1 ring-gray-100'}
      `}
      style={{ borderLeft: `3px solid ${isLive ? '#f87171' : isDone ? '#86efac' : accentColor}` }}
      onClick={() => clickable && onClick && slot_a?.match_id && onClick(slot_a.match_id)}
    >
      {/* Status bar */}
      {isLive && (
        <div className="bg-red-500 text-white text-xs font-bold px-3 py-1 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white animate-ping inline-block" />
          LIVE
          {slot_a?.current_minute != null && <span className="ml-auto">{slot_a.current_minute}′</span>}
        </div>
      )}
      {isDone && <div className="bg-green-500 text-white text-xs font-semibold px-3 py-1">✓ Završeno</div>}
      {!isLive && !isDone && slot_a?.match_id && (
        <div className="text-xs px-3 py-1" style={{ color: accentColor, backgroundColor: `${accentColor}18` }}>
          Zakazano
        </div>
      )}
      {!slot_a?.match_id && (
        <div className="bg-gray-50 text-gray-400 text-xs px-3 py-1">
          {(linkingPrelimMatchA || linkingPrelimMatchB) ? 'Čeka pobjednika/e pretkola' : 'Čeka se pobjednika'}
        </div>
      )}

      {/* Team A */}
      <div className={`flex items-center justify-between px-3 py-2.5 border-b border-gray-100 ${
        slot_a?.slot_winner ? 'bg-green-50' : 'bg-white'
      }`}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {slot_a?.slot_winner && <span className="text-green-500 text-xs shrink-0">✓</span>}
          <span className={`text-sm truncate ${
            !slot_a?.team_name ? 'text-gray-400 italic' :
            slot_a?.slot_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800'
          }`}>
            {slot_a?.team_name ?? (linkingPrelimMatchA ? `⏳ Pretkolo #${linkingPrelimMatchA.cell_number}` : 'TBD')}
          </span>
        </div>
        {hasScore && slot_a?.slot_score !== null && slot_a?.slot_score !== undefined && (
          <div className="flex items-center gap-1 shrink-0 ml-3">
            <span className={`text-xl font-black tabular-nums ${slot_a?.slot_winner ? 'text-green-600' : 'text-gray-500'}`}>
              {slot_a.slot_score}
            </span>
            {slot_a?.slot_penalty !== null && slot_a?.slot_penalty !== undefined && (
              <span className="text-xs font-bold text-blue-500 tabular-nums">({slot_a.slot_penalty})</span>
            )}
          </div>
        )}
      </div>

      {/* Team B */}
      <div className={`flex items-center justify-between px-3 py-2.5 ${
        slot_b?.slot_winner ? 'bg-green-50' : 'bg-white'
      }`}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {slot_b?.slot_winner && <span className="text-green-500 text-xs shrink-0">✓</span>}
          <span className={`text-sm truncate ${
            !slot_b?.team_name ? 'text-gray-400 italic' :
            slot_b?.slot_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800'
          }`}>
            {slot_b?.team_name ?? (linkingPrelimMatchB ? `⏳ Pretkolo #${linkingPrelimMatchB.cell_number}` : 'TBD')}
          </span>
        </div>
        {hasScore && slot_b?.slot_score !== null && slot_b?.slot_score !== undefined && (
          <div className="flex items-center gap-1 shrink-0 ml-3">
            <span className={`text-xl font-black tabular-nums ${slot_b?.slot_winner ? 'text-green-600' : 'text-gray-500'}`}>
              {slot_b.slot_score}
            </span>
            {slot_b?.slot_penalty !== null && slot_b?.slot_penalty !== undefined && (
              <span className="text-xs font-bold text-blue-500 tabular-nums">({slot_b.slot_penalty})</span>
            )}
          </div>
        )}
      </div>

      {/* Winner banner for final */}
      {isLast && isDone && (slot_a?.slot_winner || slot_b?.slot_winner) && (
        <div className="bg-gradient-to-r from-yellow-400 to-amber-400 text-white text-xs font-bold px-3 py-1.5 text-center">
          🏆 {slot_a?.slot_winner ? slot_a?.team_name : slot_b?.team_name} — Pobjednik!
        </div>
      )}
    </div>
  );
};

const BracketView: React.FC<BracketViewProps> = ({ rounds, onMatchClick, categoryName }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  if (!rounds || rounds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Trophy className="w-16 h-16 text-gray-200 mb-4" />
        <p className="text-lg font-semibold text-gray-400">Kostur još nije postavljen</p>
        <p className="text-sm text-gray-400 mt-1">Administrator će uskoro postaviti raspored utakmica</p>
      </div>
    );
  }

  const totalRounds = rounds.length;
  const firstRoundIsExtra = rounds.length > 1 && rounds[0].matches.length < rounds[1].matches.length;
  const ROW_HEIGHT = 150;

  // Which prelim cell feeds which main-bracket cell is an explicit admin choice
  // (linkPrelimCell), not implied by row index — reorder both rounds for display.
  // A cell fed by two different prelim winners spans 2 row-height units, centered
  // between its two source rows (mainRowCenters/mainRowSpans below).
  const prelimMatches = firstRoundIsExtra ? rounds[0].matches : [];
  const mainMatches = firstRoundIsExtra ? rounds[1].matches : [];
  const { prelimOrder, mainOrder, mainRowSpans, mainRowCenters, prelimRowCenters, mainPairIndices } = firstRoundIsExtra
    ? computePrelimDisplayOrder(prelimMatches, mainMatches)
    : { prelimOrder: [], mainOrder: [], mainRowSpans: [] as number[], mainRowCenters: [] as number[], prelimRowCenters: [] as number[], mainPairIndices: [] as [number, number][] };

  const mainRowUnitTotal = mainRowSpans.reduce((s, x) => s + x, 0);
  const maxMatchCount = Math.max(...rounds.map(r => r.matches.length), mainRowUnitTotal);
  const colHeight = maxMatchCount * ROW_HEIGHT;

  // A two-prelim-merge cell makes round-2 taller than a uniform layout would —
  // every round after it must inherit that extra height too, or connector
  // lines miss once later rounds render at a uniform height that no longer
  // matches where round-2's rows actually ended up.
  const roundMatchCounts = firstRoundIsExtra ? rounds.slice(1).map(r => r.matches.length) : [];
  const roundLayouts = firstRoundIsExtra
    ? propagateRoundLayouts(mainRowSpans, mainRowCenters, roundMatchCounts, mainPairIndices)
    : [];

  const displayRounds: BracketRound[] = rounds.map((round, idx) => {
    if (!firstRoundIsExtra) return round;
    if (idx === 0) return { ...round, matches: prelimOrder };
    if (idx === 1) return { ...round, matches: mainOrder };
    return round;
  });

  // Connector lines are drawn by measuring each card's actual rendered
  // position (ConnectorOverlay) rather than computed coordinates — robust
  // regardless of any row-height/centering subtlety.
  const links = computeBracketConnections(displayRounds, firstRoundIsExtra);
  const colorForRound = (roundNumber: number) => {
    const isPrelimSrc = roundNumber === 1 && firstRoundIsExtra;
    return getStage(totalRounds - roundNumber, isPrelimSrc).accent;
  };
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

  return (
    <div className="overflow-x-auto pb-6">
      <div className="relative flex min-w-max items-start gap-8 px-2 pt-2" ref={containerRef}>
        <ConnectorOverlay
          containerRef={containerRef}
          cardRefs={cardRefs}
          links={links}
          colorForRound={colorForRound}
          measureKey={rounds}
        />
        {displayRounds.map((round, roundIdx) => {
          const isLast = round.round_number === totalRounds;
          const isPrelim = round.round_number === 1 && firstRoundIsExtra;
          const isExpansionRound = round.round_number === 2 && firstRoundIsExtra;
          // Round-2 and every round after it inherit round-2's real layout
          // (propagateRoundLayouts) once a two-prelim-merge cell exists anywhere
          // below them — their cells are no longer uniformly spaced.
          const isCascadeRound = firstRoundIsExtra && round.round_number >= 2;
          const cascadeLayout = isCascadeRound ? roundLayouts[round.round_number - 2] : undefined;
          const fromEnd = totalRounds - round.round_number;
          const matchCount = round.matches.length;
          // The pretkolo column has fewer cells than the main-bracket round — give
          // it its own natural height (ROW_HEIGHT per cell) instead of stretching
          // it to the shared colHeight, so its rows align with the same row index
          // in the main-bracket column right next to it.
          // Prelim column uses absolute positioning so each prelim cell sits at
          // the same Y as its target in the main column.  Height must cover the
          // deepest possible target — use the larger of matchCount and
          // mainRowUnitTotal to stay robust during loading (when one is 0).
          const ownColHeight = isPrelim
            ? Math.max(matchCount, mainRowUnitTotal + 1) * ROW_HEIGHT
            : isCascadeRound
            ? mainRowUnitTotal * ROW_HEIGHT
            : colHeight;
          const uniformMatchHeight = isPrelim ? ROW_HEIGHT : colHeight / matchCount;
          const scheme = getStage(fromEnd, isPrelim);

          return (
            <React.Fragment key={round.round_number}>
              {/* Round column */}
              <div className="flex flex-col items-center" style={{ width: '224px' }}>
                {/* Round header badge — fixed height 40px so connector spacer can match */}
                <div style={{ height: '40px' }} className="flex items-center justify-center">
                  <div className={`px-4 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${scheme.header}`}>
                    {isLast && <Trophy className="w-3 h-3 inline mr-1" />}
                    {roundName(round.round_number, totalRounds, firstRoundIsExtra, categoryName)}
                  </div>
                </div>

                {/* Cards column with subtle background tint */}
                <div
                  className={isPrelim ? 'relative rounded-lg' : 'flex flex-col rounded-lg overflow-hidden'}
                  style={{ height: `${ownColHeight}px`, backgroundColor: scheme.colBg }}
                >
                  {round.matches.map((match, matchIdx) => (
                    <div
                      key={match.cell_number}
                      className={`relative flex flex-col items-center justify-center px-1 ${isPrelim ? 'py-3' : ''}`}
                      style={isPrelim
                        ? { position: 'absolute', top: `${((prelimRowCenters[matchIdx] ?? matchIdx + 0.5) - 0.5) * ROW_HEIGHT}px`, height: `${ROW_HEIGHT}px`, width: '100%' }
                        : { height: `${cascadeLayout ? cascadeLayout.spans[matchIdx] * ROW_HEIGHT : uniformMatchHeight}px` }}
                    >
                      {/* Phase label — absolutely positioned so it sits above the card
                          without pushing the card down from the flex-center midpoint.
                          Keeping the card at exact cell-center ensures connectors from
                          the prelim column (no label there) arrive at the same Y. */}
                      {!isPrelim && (
                        <div className="absolute top-1 left-0 right-0 text-[10px] font-semibold uppercase tracking-wide text-gray-400 text-center pointer-events-none">
                          {roundName(round.round_number, totalRounds, firstRoundIsExtra, categoryName)}
                        </div>
                      )}
                      <div ref={setCardRef(match.slot_a.slot_id, match.slot_b?.slot_id)}>
                        <MatchCard
                          match={match}
                          isLast={isLast}
                          accentColor={scheme.accent}
                          onClick={onMatchClick}
                          linkingPrelimMatchA={isExpansionRound ? findLinkingPrelimMatch(prelimMatches, match.slot_a.slot_id) : undefined}
                          linkingPrelimMatchB={isExpansionRound && match.slot_b ? findLinkingPrelimMatch(prelimMatches, match.slot_b.slot_id) : undefined}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default BracketView;
