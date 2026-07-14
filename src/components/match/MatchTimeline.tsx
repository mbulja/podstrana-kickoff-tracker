import React, { useState } from 'react';
import { Target, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TimelineEvent {
  id: string | number;
  minute: number;
  type: 'goal' | 'card';
  player_name: string;
  team_name: string;
  team_id?: number | null;
  card_type?: string | number;
  scoreAfter?: string;
  is_own_goal?: boolean;
  player_id?: number | null;
}

interface MatchTimelineProps {
  timeline: TimelineEvent[];
  duration?: number;
  homeTeamName?: string;
  awayTeamName?: string;
  homeTeamId?: number | null;
  awayTeamId?: number | null;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({
  timeline,
  duration = 40,
  homeTeamName,
  awayTeamName,
  homeTeamId,
  awayTeamId,
}) => {
  const navigate = useNavigate();
  const [activeEvents, setActiveEvents] = useState<TimelineEvent[]>([]);

  if (!timeline || timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);
  const sortedTimeline = [...timeline].sort((a, b) => a.minute - b.minute);
  const allTeams = [...new Set(timeline.map(e => e.team_name))];
  const homeTeam = homeTeamName || allTeams[0];
  const awayTeam = awayTeamName || allTeams[1];

  const isYellowCard = (event: TimelineEvent) => {
    if (event.type !== 'card') return false;
    const s = String(event.card_type || '').toLowerCase();
    return s === 'žuti' || s === 'yellow' || event.card_type === 1 || event.card_type === '1';
  };

  const getIconBg = (event: TimelineEvent) =>
    event.type === 'goal' ? 'bg-green-500' : isYellowCard(event) ? 'bg-yellow-400' : 'bg-red-500';

  const timelineWithScores = sortedTimeline.map((event, index) => {
    if (event.type !== 'goal') return event;
    let h = 0, a = 0;
    for (let i = 0; i <= index; i++) {
      if (sortedTimeline[i].type === 'goal') {
        const g = sortedTimeline[i];
        // Use team_id for comparison — avoids name mismatch bugs (case, spacing, etc.)
        const scoringId = g.is_own_goal
          ? (g.team_id === homeTeamId ? awayTeamId : homeTeamId)
          : g.team_id;
        if (scoringId != null && scoringId === homeTeamId) h++;
        else if (scoringId != null && scoringId === awayTeamId) a++;
        else {
          // Fallback: name comparison when team_id is missing
          const scoringName = g.is_own_goal
            ? allTeams.find(t => t !== g.team_name)
            : g.team_name;
          if (scoringName === homeTeam) h++;
          else if (scoringName === awayTeam) a++;
        }
      }
    }
    return { ...event, scoreAfter: `${h}:${a}` };
  });

  const eventsByMinute = timelineWithScores.reduce((acc, event) => {
    if (!acc[event.minute]) acc[event.minute] = [];
    acc[event.minute].push(event);
    return acc;
  }, {} as Record<number, TimelineEvent[]>);

  const positionedEvents = Object.entries(eventsByMinute).map(([minute, events]) => ({
    minute: parseInt(minute),
    position: Math.min((parseInt(minute) / duration) * 100, 100),
    events,
  }));

  const clearActive = () => setActiveEvents([]);

  const handlePlayerClick = (e: React.MouseEvent, playerId: number | null | undefined) => {
    if (!playerId) return;
    e.stopPropagation();
    navigate(`/players/${playerId}`);
  };

  const handleTeamClick = (e: React.MouseEvent, teamId: number | null | undefined) => {
    if (!teamId) return;
    e.stopPropagation();
    navigate(`/teams/${teamId}`);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 sm:px-6 py-5 sm:py-6">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5 text-center">
        Tijek utakmice
      </h3>

      {/* Timeline bar */}
      <div className="relative mb-3">
        <div className="w-full h-2 rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-400" />
        <div className="flex justify-between mt-2 text-xs font-medium text-slate-400">
          <span>0'</span>
          <span>{halfTime}'</span>
          <span>{duration}'</span>
        </div>

        {positionedEvents.map(group => (
          <div
            key={group.minute}
            className="absolute -translate-x-1/2 flex gap-0.5 cursor-pointer"
            style={{ left: `${Math.max(1, Math.min(99, group.position))}%`, top: '-5px' }}
            onMouseEnter={() => setActiveEvents(group.events)}
            onMouseLeave={clearActive}
          >
            {group.events.map((event, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm hover:scale-150 transition-transform ${getIconBg(event)}`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Info panel — appears below the bar on hover/click */}
      <div className="min-h-[2.5rem] mb-4">
        {activeEvents.length > 0 && (
          <div className="rounded-xl border border-slate-100 bg-slate-50 divide-y divide-slate-100 overflow-hidden">
            {activeEvents.map((event, i) => {
              const Icon = event.type === 'goal' ? Target : Square;
              // For own goals, show the benefiting team (opponent), not the one that committed it
              const benefitingTeamId = event.is_own_goal
                ? (event.team_id === homeTeamId ? awayTeamId : homeTeamId)
                : (event.team_id ?? (event.team_name === homeTeam ? homeTeamId : awayTeamId));
              const benefitingTeamName = event.is_own_goal
                ? (event.team_name === homeTeam ? awayTeam : homeTeam)
                : event.team_name;
              return (
                <div key={i} className="px-4 py-2.5 flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${getIconBg(event)}`}>
                    <Icon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800">
                      {event.minute}' —{' '}
                      {event.player_id && !event.is_own_goal ? (
                        <span
                          className="cursor-pointer hover:underline hover:text-[rgb(130,187,202)] transition-colors"
                          onClick={(e) => handlePlayerClick(e, event.player_id)}
                        >
                          {event.player_name}
                        </span>
                      ) : (
                        <span>{event.is_own_goal ? `${event.player_name} (autogol)` : event.player_name}</span>
                      )}
                    </p>
                    {benefitingTeamId ? (
                      <p
                        className="text-[10px] text-slate-400 truncate cursor-pointer hover:text-[rgb(130,187,202)] hover:underline transition-colors"
                        onClick={(e) => handleTeamClick(e, benefitingTeamId)}
                      >
                        {benefitingTeamName}
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-400 truncate">{benefitingTeamName}</p>
                    )}
                  </div>
                  <div className="shrink-0">
                    {event.type === 'goal' && (event as any).scoreAfter && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(34,197,94,0.12)', color: 'rgb(22,163,74)' }}
                      >
                        {(event as any).scoreAfter}
                      </span>
                    )}
                    {event.type === 'card' && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isYellowCard(event) ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {isYellowCard(event) ? 'ŽUTI' : 'CRVENI'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Team header labels */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className={`flex-1 text-right text-[11px] font-bold uppercase tracking-wider truncate ${homeTeamId ? 'cursor-pointer hover:underline' : ''}`}
          style={{ color: 'rgb(60,120,140)' }}
          onClick={(e) => handleTeamClick(e, homeTeamId)}
        >
          {homeTeam}
        </div>
        <div className="w-10 shrink-0" />
        <div
          className={`flex-1 text-left text-[11px] font-bold uppercase tracking-wider truncate ${awayTeamId ? 'cursor-pointer hover:underline' : ''}`}
          style={{ color: 'rgb(20,40,80)' }}
          onClick={(e) => handleTeamClick(e, awayTeamId)}
        >
          {awayTeam}
        </div>
      </div>

      <div className="border-t border-slate-100 mb-3" />

      {/* Two-column event list */}
      <div className="space-y-1">
        {timelineWithScores.map((event, index) => {
          // For own goals, team_name/team_id is the team that committed it;
          // the goal benefits the opponent, so flip the side.
          const isHome = event.is_own_goal
            ? (homeTeamId != null ? event.team_id !== homeTeamId : event.team_name !== homeTeam)
            : (homeTeamId != null ? event.team_id === homeTeamId : event.team_name === homeTeam);
          const isGoal = event.type === 'goal';
          const Icon = isGoal ? Target : Square;
          const isActive = activeEvents.some(e => e === event || (e.minute === event.minute && e.player_name === event.player_name));
          const canClickPlayer = !!event.player_id && !event.is_own_goal;

          return (
            <div
              key={`evt-${index}`}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${
                isActive ? 'bg-slate-100' : 'hover:bg-slate-50'
              }`}
              onMouseEnter={() => setActiveEvents([event])}
              onMouseLeave={clearActive}
            >
              {/* Home side */}
              <div className="flex-1 flex justify-end items-center gap-1.5">
                {isHome && (
                  <>
                    {isGoal && (event as any).scoreAfter && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                        style={{ background: 'rgba(34,197,94,0.12)', color: 'rgb(22,163,74)' }}
                      >
                        {(event as any).scoreAfter}
                      </span>
                    )}
                    <span
                      className={`text-xs sm:text-sm font-semibold text-slate-800 text-right leading-tight ${canClickPlayer ? 'cursor-pointer hover:text-[rgb(130,187,202)] hover:underline' : ''}`}
                      onClick={(e) => canClickPlayer && handlePlayerClick(e, event.player_id)}
                    >
                      {event.is_own_goal ? `${event.player_name} (ag)` : event.player_name}
                    </span>
                  </>
                )}
              </div>

              {/* Center: icon + minute */}
              <div className="flex flex-col items-center shrink-0 w-10">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm ${getIconBg(event)}`}>
                  <Icon className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[10px] font-bold text-slate-400 leading-tight mt-0.5">
                  {event.minute}'
                </span>
              </div>

              {/* Away side */}
              <div className="flex-1 flex justify-start items-center gap-1.5">
                {!isHome && (
                  <>
                    <span
                      className={`text-xs sm:text-sm font-semibold text-slate-800 text-left leading-tight ${canClickPlayer ? 'cursor-pointer hover:text-[rgb(130,187,202)] hover:underline' : ''}`}
                      onClick={(e) => canClickPlayer && handlePlayerClick(e, event.player_id)}
                    >
                      {event.is_own_goal ? `${event.player_name} (ag)` : event.player_name}
                    </span>
                    {isGoal && (event as any).scoreAfter && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                        style={{ background: 'rgba(34,197,94,0.12)', color: 'rgb(22,163,74)' }}
                      >
                        {(event as any).scoreAfter}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MatchTimeline;
