
import React from 'react';
import { Clock, Calendar, Flag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MatchHeaderProps {
  matchDetails: any;
}

const formatCroatianDate = (dateString: string) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime()) || date.getTime() <= 0) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return '';
  }
};

const MatchHeader: React.FC<MatchHeaderProps> = ({ matchDetails }) => {
  const navigate = useNavigate();
  const isLive = matchDetails.status === 'uživo' || matchDetails.status === 'live';
  const isFinished = matchDetails.status === 'odigrano' || matchDetails.status === 'finished';
  const isWalkover = !!matchDetails.is_walkover;
  const showScore = isLive || isFinished;

  const homeTeamName = matchDetails.home_team_name || matchDetails.teams?.[0] || 'Domaći tim';
  const awayTeamName = matchDetails.away_team_name || matchDetails.teams?.[1] || 'Gostujući tim';
  const homeTeamId = matchDetails.home_team_id ?? null;
  const awayTeamId = matchDetails.away_team_id ?? null;
  const homeScore = matchDetails.home_score ?? matchDetails.scores?.[0] ?? 0;
  const awayScore = matchDetails.away_score ?? matchDetails.scores?.[1] ?? 0;
  const referees = [matchDetails.referee, matchDetails.referee_2].filter(Boolean);

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm" style={{ border: '2px solid rgba(20,40,80,0.12)' }}>
      {/* Status bar */}
      <div
        className="px-5 py-3 flex justify-between items-center"
        style={{ background: isLive ? '#dc3545' : 'rgb(20,40,80)' }}
      >
        <span className="text-white/90 text-xs font-bold uppercase tracking-widest">
          {matchDetails.category_name || ''}
        </span>
        <div className="flex items-center gap-3 shrink-0">
          {isLive && (
            <span className="flex items-center gap-1.5 text-white text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              UŽIVO
            </span>
          )}
          {isFinished && !isWalkover && <span className="text-white/70 text-xs font-semibold">ZAVRŠENO</span>}
          {isWalkover && (
            <span className="flex items-center gap-1 text-amber-300 text-xs font-bold">
              <Flag className="w-3 h-3" />
              PREDAJA (W/O)
            </span>
          )}
          {!isLive && !isFinished && (
            <span className="text-white/60 text-xs capitalize">{matchDetails.status}</span>
          )}
          {matchDetails.match_time && matchDetails.match_time.slice(0, 5) !== '00:00' && (
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Clock className="w-3 h-3" />
              {matchDetails.match_time.slice(0, 5)}
            </span>
          )}
          {matchDetails.match_date && formatCroatianDate(matchDetails.match_date) && (
            <span className="flex items-center gap-1 text-white/60 text-xs">
              <Calendar className="w-3 h-3" />
              {formatCroatianDate(matchDetails.match_date)}
            </span>
          )}
        </div>
      </div>

      {/* Score area */}
      <div className="bg-white px-6 py-8 sm:py-10">
        {showScore ? (
          <div className="flex items-center gap-3 sm:gap-8">
            <h2
              className={`flex-1 text-right text-base sm:text-xl font-bold text-slate-800 leading-tight ${homeTeamId ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
              onClick={() => homeTeamId && navigate(`/teams/${homeTeamId}`)}
            >
              {homeTeamName}
            </h2>
            <div
              className="shrink-0 flex items-baseline gap-2 px-5 sm:px-8 py-3 sm:py-4 rounded-2xl"
              style={{ background: 'rgb(20,40,80)' }}
            >
              <span className="text-3xl sm:text-5xl font-black text-white tabular-nums">{homeScore}</span>
              <span className="text-slate-400 text-xl sm:text-3xl font-light">–</span>
              <span className="text-3xl sm:text-5xl font-black text-white tabular-nums">{awayScore}</span>
            </div>
            <h2
              className={`flex-1 text-left text-base sm:text-xl font-bold text-slate-800 leading-tight ${awayTeamId ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
              onClick={() => awayTeamId && navigate(`/teams/${awayTeamId}`)}
            >
              {awayTeamName}
            </h2>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <h2
              className={`flex-1 text-right text-base sm:text-xl font-bold text-slate-800 leading-tight ${homeTeamId ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
              onClick={() => homeTeamId && navigate(`/teams/${homeTeamId}`)}
            >
              {homeTeamName}
            </h2>
            <div
              className="shrink-0 px-5 py-2 rounded-xl font-black text-sm tracking-widest"
              style={{ background: 'rgba(130,187,202,0.15)', color: 'rgb(60,120,140)' }}
            >
              VS
            </div>
            <h2
              className={`flex-1 text-left text-base sm:text-xl font-bold text-slate-800 leading-tight ${awayTeamId ? 'cursor-pointer hover:text-[rgb(130,187,202)] transition-colors' : ''}`}
              onClick={() => awayTeamId && navigate(`/teams/${awayTeamId}`)}
            >
              {awayTeamName}
            </h2>
          </div>
        )}

        {isWalkover && (
          <div className="mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
            <Flag className="w-4 h-4 text-amber-500 shrink-0" />
            <p className="text-sm text-amber-800 font-medium">
              Utakmica završila predajom —{' '}
              ekipa{' '}
              <span className="font-bold">
                {homeScore < awayScore ? homeTeamName : awayTeamName}
              </span>{' '}
              predala
            </p>
          </div>
        )}
        {matchDetails.penalty_home != null && matchDetails.penalty_away != null && (
          <p className="text-center text-sm text-slate-500 mt-4">
            Penali:{' '}
            <span className="font-bold text-slate-700">
              {matchDetails.penalty_home} – {matchDetails.penalty_away}
            </span>
          </p>
        )}
      </div>

      {/* Footer: faza + suci */}
      <div
        className="px-5 py-3 flex flex-wrap items-center justify-between gap-2"
        style={{ background: 'rgba(20,40,80,0.03)', borderTop: '1px solid rgba(20,40,80,0.08)' }}
      >
        {matchDetails.round_name ? (
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ background: 'rgba(130,187,202,0.2)', color: 'rgb(60,120,140)' }}
          >
            {matchDetails.round_name}
          </span>
        ) : (
          <span />
        )}

        {referees.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="text-sm leading-none">🟨</span>
            <span className="text-xs text-slate-400 font-medium">
              {referees.length > 1 ? 'Suci:' : 'Sudac:'}
            </span>
            <span className="text-xs font-semibold text-slate-700">{referees.join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchHeader;
