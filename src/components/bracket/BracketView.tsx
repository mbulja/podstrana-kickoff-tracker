import React from 'react';
import { Trophy } from 'lucide-react';

interface BracketSlot {
  slot_id: number;
  round_number: number;
  position: number;
  team_id: number | null;
  team_name: string | null;
  match_id: number | null;
  slot_status: string;
  match_status: string | null;
  current_minute: number | null;
  home_score: number | null;
  away_score: number | null;
  home_winner: boolean | null;
  away_winner: boolean | null;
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

interface BracketViewProps {
  rounds: BracketRound[];
  onMatchClick?: (matchId: number) => void;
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

const roundName = (round: number, total: number, firstRoundIsExtra: boolean) => {
  if (round === 1 && firstRoundIsExtra) return 'Preliminarna';
  const fromEnd = total - round;
  if (fromEnd === 0) return 'Finale';
  if (fromEnd === 1) return 'Polufinale';
  if (fromEnd === 2) return 'Četvrtfinale';
  if (fromEnd === 3) return 'Osmina finala';
  return `${Math.pow(2, fromEnd + 1)}. finala`;
};

// SVG connector drawn between two rounds
const ConnectorSVG: React.FC<{
  fromCount: number;
  nextCount: number;
  matchHeight: number;
  colHeight: number;
  accent: string;
}> = ({ fromCount, nextCount, matchHeight, colHeight, accent }) => {
  const W = 30;

  // Preliminary → main: each cell connects 1:1 (straight lines)
  if (nextCount > fromCount) {
    return (
      <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
        {Array.from({ length: fromCount }, (_, mi) => {
          const y = matchHeight * (mi + 0.5);
          return <line key={mi} x1={0} y1={y} x2={W} y2={y} stroke={accent} strokeWidth={1.5} />;
        })}
      </svg>
    );
  }

  // Normal bracket: pairs merge into next round cells
  const pairCount = Math.floor(fromCount / 2);

  return (
    <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
      {Array.from({ length: pairCount }, (_, k) => {
        const topY    = matchHeight * (2 * k + 0.5);
        const bottomY = matchHeight * (2 * k + 1.5);
        const midY    = matchHeight * (2 * k + 1);
        return (
          <g key={k}>
            {/* Top arm: right then down to midpoint */}
            <path d={`M 0,${topY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            {/* Bottom arm: right then up to midpoint */}
            <path d={`M 0,${bottomY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            {/* Output: midpoint to right edge */}
            <line x1={W / 2} y1={midY} x2={W} y2={midY} stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        );
      })}
      {/* Handle odd cell if fromCount is odd (shouldn't happen in valid brackets) */}
      {fromCount % 2 === 1 && (
        <line
          x1={0} y1={matchHeight * (fromCount - 0.5)}
          x2={W} y2={matchHeight * (fromCount - 0.5)}
          stroke={accent} strokeWidth={1.5}
        />
      )}
    </svg>
  );
};

const MatchCard: React.FC<{
  match: BracketMatch;
  isLast: boolean;
  accentColor: string;
  onClick?: (matchId: number) => void;
}> = ({ match, isLast, accentColor, onClick }) => {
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
        <div className="bg-gray-50 text-gray-400 text-xs px-3 py-1">Čeka se pobjednika</div>
      )}

      {/* Team A */}
      <div className={`flex items-center justify-between px-3 py-2.5 border-b border-gray-100 ${
        slot_a?.home_winner ? 'bg-green-50' : 'bg-white'
      }`}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {slot_a?.home_winner && <span className="text-green-500 text-xs shrink-0">✓</span>}
          <span className={`text-sm truncate ${
            !slot_a?.team_name ? 'text-gray-400 italic' :
            slot_a?.home_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800'
          }`}>
            {slot_a?.team_name ?? 'TBD'}
          </span>
        </div>
        {hasScore && slot_a?.home_score !== null && slot_a?.home_score !== undefined && (
          <div className="flex items-center gap-1 shrink-0 ml-3">
            <span className={`text-xl font-black tabular-nums ${slot_a?.home_winner ? 'text-green-600' : 'text-gray-500'}`}>
              {slot_a.home_score}
            </span>
            {slot_a?.penalty_home !== null && slot_a?.penalty_home !== undefined && (
              <span className="text-xs font-bold text-blue-500 tabular-nums">({slot_a.penalty_home})</span>
            )}
          </div>
        )}
      </div>

      {/* Team B */}
      <div className={`flex items-center justify-between px-3 py-2.5 ${
        slot_b?.away_winner ? 'bg-green-50' : 'bg-white'
      }`}>
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {slot_b?.away_winner && <span className="text-green-500 text-xs shrink-0">✓</span>}
          <span className={`text-sm truncate ${
            !slot_b?.team_name ? 'text-gray-400 italic' :
            slot_b?.away_winner ? 'font-bold text-green-700' : 'font-medium text-gray-800'
          }`}>
            {slot_b?.team_name ?? 'TBD'}
          </span>
        </div>
        {hasScore && slot_a?.away_score !== null && slot_a?.away_score !== undefined && (
          <div className="flex items-center gap-1 shrink-0 ml-3">
            <span className={`text-xl font-black tabular-nums ${slot_b?.away_winner ? 'text-green-600' : 'text-gray-500'}`}>
              {slot_a.away_score}
            </span>
            {slot_a?.penalty_away !== null && slot_a?.penalty_away !== undefined && (
              <span className="text-xs font-bold text-blue-500 tabular-nums">({slot_a.penalty_away})</span>
            )}
          </div>
        )}
      </div>

      {/* Winner banner for final */}
      {isLast && isDone && (slot_a?.home_winner || slot_b?.away_winner) && (
        <div className="bg-gradient-to-r from-yellow-400 to-amber-400 text-white text-xs font-bold px-3 py-1.5 text-center">
          🏆 {slot_a?.home_winner ? slot_a?.team_name : slot_b?.team_name} — Pobjednik!
        </div>
      )}
    </div>
  );
};

const BracketView: React.FC<BracketViewProps> = ({ rounds, onMatchClick }) => {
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
  const maxMatchCount = Math.max(...rounds.map(r => r.matches.length));
  const colHeight = maxMatchCount * ROW_HEIGHT;

  return (
    <div className="overflow-x-auto pb-6">
      <div className="flex min-w-max items-start px-2 pt-2">
        {rounds.map((round, roundIdx) => {
          const isLast = round.round_number === totalRounds;
          const isPrelim = round.round_number === 1 && firstRoundIsExtra;
          const fromEnd = totalRounds - round.round_number;
          const matchCount = round.matches.length;
          const matchHeight = colHeight / matchCount;
          const scheme = getStage(fromEnd, isPrelim);

          const nextRound = rounds[roundIdx + 1];

          return (
            <React.Fragment key={round.round_number}>
              {/* Round column */}
              <div className="flex flex-col items-center" style={{ width: '224px' }}>
                {/* Round header badge — fixed height 40px so connector spacer can match */}
                <div style={{ height: '40px' }} className="flex items-center justify-center">
                  <div className={`px-4 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${scheme.header}`}>
                    {isLast && <Trophy className="w-3 h-3 inline mr-1" />}
                    {roundName(round.round_number, totalRounds, firstRoundIsExtra)}
                  </div>
                </div>

                {/* Cards column with subtle background tint */}
                <div
                  className="flex flex-col rounded-lg overflow-hidden"
                  style={{ height: `${colHeight}px`, backgroundColor: scheme.colBg }}
                >
                  {round.matches.map((match) => (
                    <div
                      key={match.cell_number}
                      className="flex items-center justify-center px-1 py-4"
                      style={{ height: `${matchHeight}px` }}
                    >
                      <MatchCard
                        match={match}
                        isLast={isLast}
                        accentColor={scheme.accent}
                        onClick={onMatchClick}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* SVG connector to next round — spacer matches header badge height */}
              {nextRound && (
                <div className="flex flex-col">
                  <div style={{ height: '40px', flexShrink: 0 }} />
                  <ConnectorSVG
                    fromCount={matchCount}
                    nextCount={nextRound.matches.length}
                    matchHeight={matchHeight}
                    colHeight={colHeight}
                    accent={scheme.accent}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default BracketView;
