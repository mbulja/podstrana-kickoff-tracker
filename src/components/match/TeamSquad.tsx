
import React from 'react';
import { Users, Target, Square } from 'lucide-react';

interface TeamSquadProps {
  teamName: string;
  players: any[];
  teamColor: 'blue' | 'red' | 'green';
  getPlayerEvents: (playerName: string) => { goals: any[]; cards: any[] };
}

const TeamSquad: React.FC<TeamSquadProps> = ({ teamName, players, teamColor, getPlayerEvents }) => {
  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      playerBg: 'bg-blue-100',
      playerBorder: 'border-blue-300'
    },
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      playerBg: 'bg-red-100',
      playerBorder: 'border-red-300'
    },
    green: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      playerBg: 'bg-green-100',
      playerBorder: 'border-green-300'
    }
  };

  const colors = colorClasses[teamColor];

  return (
    <div className={`${colors.bg} rounded-lg p-3 sm:p-4 border ${colors.border}`}>
      <h4 className={`font-semibold mb-2 sm:mb-3 flex items-center gap-2 ${colors.text} text-sm sm:text-base`}>
        <Users className="w-3 h-3 sm:w-4 sm:h-4" />
        <span className="truncate">{teamName} ({players.length})</span>
      </h4>
      <div className="space-y-2">
        {players.length > 0 ? (
          players.map((player: any) => {
            const playerName = `${player.first_name} ${player.last_name}`;
            const events = getPlayerEvents(playerName);
            
            return (
              <div key={player.player_id} className={`flex justify-between items-center p-2 sm:p-3 ${colors.playerBg} rounded border ${colors.playerBorder}`}>
                <span className="text-xs sm:text-sm font-medium truncate pr-2">
                  {playerName}
                </span>
                <div className="flex items-center gap-1 flex-wrap">
                  {/* Goals */}
                  {events.goals.map((goal: any) => (
                    <div key={goal.goal_id} className="flex items-center gap-1 bg-green-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs whitespace-nowrap">
                      <Target className="w-2 h-2 sm:w-3 sm:h-3" />
                      <span>{goal.minute}'</span>
                    </div>
                  ))}
                  {/* Cards */}
                  {events.cards.map((card: any) => (
                    <div key={card.card_id} className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs whitespace-nowrap ${
                      card.card_type?.toLowerCase() === 'žuti' || card.card_type?.toLowerCase() === 'yellow'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}>
                      <Square className="w-1.5 h-1.5 sm:w-2 sm:h-2" />
                      <span>{card.minute}'</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-xs sm:text-sm text-gray-500">No players listed</div>
        )}
      </div>
    </div>
  );
};

export default TeamSquad;
