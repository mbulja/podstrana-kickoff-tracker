
import React from 'react';
import { Users, Target, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TeamSquadProps {
  teamName: string;
  teamId?: number | null;
  players: any[];
  teamColor: 'blue' | 'red';
  getPlayerEvents: (playerId: number) => { goals: any[]; cards: any[] };
  teamLeader?: string | null;
}

const TeamSquad: React.FC<TeamSquadProps> = ({ teamName, teamId, players, teamColor, getPlayerEvents, teamLeader }) => {
  const navigate = useNavigate();
  const isHome = teamColor === 'blue';

  const accentColor = isHome ? 'rgb(130,187,202)' : 'rgb(20,40,80)';
  const accentBg = isHome ? 'rgba(130,187,202,0.12)' : 'rgba(20,40,80,0.06)';
  const accentBorder = isHome ? 'rgba(130,187,202,0.3)' : 'rgba(20,40,80,0.15)';
  const accentText = isHome ? 'rgb(60,120,140)' : 'rgb(20,40,80)';
  const rowBg = isHome ? 'rgba(130,187,202,0.08)' : 'rgba(20,40,80,0.04)';
  const rowBorder = isHome ? 'rgba(130,187,202,0.2)' : 'rgba(20,40,80,0.1)';

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-sm"
      style={{ background: accentBg, border: `2px solid ${accentBorder}` }}
    >
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center gap-2"
        style={{ borderBottom: `1px solid ${accentBorder}` }}
      >
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: accentColor }}
        >
          <Users className="w-3.5 h-3.5 text-white" />
        </div>
        <span
          className={`font-bold text-sm truncate ${teamId ? 'cursor-pointer hover:underline' : ''}`}
          style={{ color: accentText }}
          onClick={() => teamId && navigate(`/teams/${teamId}`)}
        >
          {teamName}
        </span>
        <span
          className="ml-auto text-xs font-semibold px-2 py-0.5 rounded-full shrink-0"
          style={{ background: accentColor, color: 'white' }}
        >
          {players.length}
        </span>
      </div>

      {/* Player list */}
      <div className="p-3 space-y-1.5">
        {players.length > 0 ? (
          players.map((player: any) => {
            const playerName = `${player.first_name} ${player.last_name}`;
            const events = getPlayerEvents(player.player_id);
            const hasEvents = events.goals.length > 0 || events.cards.length > 0;

            return (
              <div
                key={player.player_id}
                className="flex justify-between items-center px-3 py-2 rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                style={{ background: rowBg, border: `1px solid ${rowBorder}` }}
                onClick={() => navigate(`/players/${player.player_id}`)}
              >
                <span className="text-xs sm:text-sm font-medium text-slate-700 truncate pr-2">
                  {playerName}
                </span>
                {hasEvents && (
                  <div className="flex items-center gap-1 flex-wrap justify-end">
                    {events.goals.map((goal: any) => (
                      <div
                        key={goal.goal_id}
                        className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white whitespace-nowrap"
                        style={{ background: 'rgb(34,197,94)' }}
                      >
                        <Target className="w-2.5 h-2.5" />
                        <span>{goal.minute}'</span>
                      </div>
                    ))}
                    {events.cards.map((card: any) => {
                      const isYellow =
                        card.card_type?.toLowerCase() === 'žuti' ||
                        card.card_type?.toLowerCase() === 'yellow';
                      return (
                        <div
                          key={card.card_id}
                          className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white whitespace-nowrap"
                          style={{ background: isYellow ? 'rgb(234,179,8)' : 'rgb(239,68,68)' }}
                        >
                          <Square className="w-2 h-2" />
                          <span>{card.minute}'</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-xs text-slate-400 text-center py-2">Nema upisanih igrača</p>
        )}
        {teamLeader && (
          <div
            className="flex items-center gap-2 px-3 py-2 mt-1 rounded-lg"
            style={{ borderTop: `1px solid ${accentBorder}` }}
          >
            <span className="text-xs text-slate-400">Voditelj:</span>
            <span className="text-xs sm:text-sm font-medium text-slate-700">{teamLeader}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamSquad;
