
import React from 'react';
import { Clock, Calendar } from 'lucide-react';

interface MatchHeaderProps {
  matchDetails: any;
}

const formatCroatianDate = (dateString: string) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return dateString;
  }
};

// These helpers are kept for future match-specific display logic if needed
const isSpecificMatch = (homeTeam: string, awayTeam: string) => {
  const h = homeTeam.toUpperCase().trim();
  const a = awayTeam.toUpperCase().trim();
  return (h.includes('BARBERSHOP') && h.includes('MEŠTAR') && a.includes('RENT') && a.includes('ROBERTS')) ||
         (a.includes('BARBERSHOP') && a.includes('MEŠTAR') && h.includes('RENT') && h.includes('ROBERTS'));
};

const isSombreroMatch = (homeTeam: string, awayTeam: string) => {
  const h = homeTeam.toUpperCase().trim();
  const a = awayTeam.toUpperCase().trim();
  return (h.includes('SOMBRERO') && a.includes('ALU') && a.includes('PVC') && a.includes('DŽAJA')) ||
         (a.includes('SOMBRERO') && h.includes('ALU') && h.includes('PVC') && h.includes('DŽAJA'));
};

const isBarbershopAlbaMatch = (homeTeam: string, awayTeam: string) => {
  const h = homeTeam.toUpperCase().trim();
  const a = awayTeam.toUpperCase().trim();
  return (h.includes('BARBERSHOP') && h.includes('ALBA') && a.includes('MULCI')) ||
         (a.includes('BARBERSHOP') && a.includes('ALBA') && h.includes('MULCI'));
};

const MatchHeader: React.FC<MatchHeaderProps> = ({ matchDetails }) => {
  const isLive = matchDetails.status === 'uživo' || matchDetails.status === 'live';
  const isFinished = matchDetails.status === 'odigrano' || matchDetails.status === 'finished';
  const showScore = isLive || isFinished;

  const homeTeamName = matchDetails.home_team_name || matchDetails.teams?.[0] || 'Domaći tim';
  const awayTeamName = matchDetails.away_team_name || matchDetails.teams?.[1] || 'Gostujući tim';

  const homeScore = matchDetails.home_score ?? matchDetails.scores?.[0] ?? 0;
  const awayScore = matchDetails.away_score ?? matchDetails.scores?.[1] ?? 0;

  return (
    <div className="rounded-2xl overflow-hidden border-2 border-slate-200 shadow-sm">
      {/* ── Header bar ── */}
      <div className={`px-5 py-3 flex justify-between items-center ${isLive ? 'bg-red-500' : 'bg-slate-800'}`}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-white/90 text-xs font-bold uppercase tracking-wider truncate">
            {matchDetails.category_name || ''}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isLive && (
            <span className="flex items-center gap-1.5 text-white text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              UŽIVO
            </span>
          )}
          {isFinished && (
            <span className="text-white/70 text-xs font-semibold">ZAVRŠENO</span>
          )}
          {!isLive && !isFinished && (
            <span className="text-white/60 text-xs font-medium capitalize">{matchDetails.status}</span>
          )}
          {matchDetails.match_time && (
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Clock className="w-3 h-3" />
              {matchDetails.match_time}
            </span>
          )}
          {matchDetails.match_date && (
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Calendar className="w-3 h-3" />
              {formatCroatianDate(matchDetails.match_date)}
            </span>
          )}
        </div>
      </div>

      {/* ── Score area ── */}
      <div className="bg-white px-6 py-8">
        {showScore ? (
          <div className="flex items-center gap-3 sm:gap-6">
            <h3 className="flex-1 text-right text-base sm:text-2xl font-bold text-slate-800 leading-tight">
              {homeTeamName}
            </h3>
            <div className="shrink-0 flex items-baseline gap-2 bg-slate-900 px-4 sm:px-6 py-3 rounded-2xl shadow-inner">
              <span className="text-3xl sm:text-5xl font-black text-white tabular-nums">{homeScore}</span>
              <span className="text-slate-400 text-xl sm:text-3xl font-light">–</span>
              <span className="text-3xl sm:text-5xl font-black text-white tabular-nums">{awayScore}</span>
            </div>
            <h3 className="flex-1 text-left text-base sm:text-2xl font-bold text-slate-800 leading-tight">
              {awayTeamName}
            </h3>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <h3 className="flex-1 text-right text-base sm:text-2xl font-bold text-slate-800 leading-tight">
              {homeTeamName}
            </h3>
            <div className="shrink-0 px-4 py-2 border-2 border-slate-200 rounded-xl text-slate-400 font-bold text-sm tracking-widest">
              VS
            </div>
            <h3 className="flex-1 text-left text-base sm:text-2xl font-bold text-slate-800 leading-tight">
              {awayTeamName}
            </h3>
          </div>
        )}

        {/* Penalties */}
        {matchDetails.penalty_home !== null && matchDetails.penalty_home !== undefined &&
         matchDetails.penalty_away !== null && matchDetails.penalty_away !== undefined && (
          <p className="text-center text-sm text-slate-500 mt-4">
            Penali:{' '}
            <span className="font-bold text-slate-700">
              {matchDetails.penalty_home} – {matchDetails.penalty_away}
            </span>
          </p>
        )}
      </div>

      {/* ── Round footer ── */}
      {matchDetails.round_name && (
        <div className="bg-slate-50 border-t border-slate-100 px-5 py-2.5 text-center">
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ background: 'rgba(130,187,202,0.15)', color: 'rgb(80,140,160)' }}
          >
            {matchDetails.round_name}
          </span>
        </div>
      )}
    </div>
  );
};

export default MatchHeader;
