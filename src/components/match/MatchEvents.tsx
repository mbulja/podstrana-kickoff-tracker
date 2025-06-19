import React from 'react';
import { Target, Square } from 'lucide-react';

interface MatchEventsProps {
  goals: any[];
  cards: any[];
}

const MatchEvents: React.FC<MatchEventsProps> = ({ goals, cards }) => {
  // Helper function to get card icon color
  const getCardIconColor = (cardType: string) => {
    const lowerType = cardType.toLowerCase();
    if (lowerType === 'žuti' || lowerType === 'yellow') {
      return 'text-yellow-600';
    }
    if (lowerType === 'crveni' || lowerType === 'red') {
      return 'text-red-600';
    }
    return 'text-gray-600';
  };

  if (goals.length === 0 && cards.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* Goals Summary */}
      {goals.length > 0 && (
        <div className="bg-green-50 rounded-lg p-3 sm:p-4 border border-green-200">
          <h4 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-green-700 text-sm sm:text-base">
            <Target className="w-3 h-3 sm:w-4 sm:h-4" />
            Golovi ({goals.length})
          </h4>
          <div className="space-y-2">
            {goals.map((goal: any) => (
              <div key={goal.goal_id} className="flex justify-between items-center p-2 bg-green-100 rounded border border-green-300">
                <span className="text-xs sm:text-sm font-medium truncate pr-2">
                  {goal.player_name || `${goal.first_name} ${goal.last_name}`}
                </span>
                <span className="text-xs text-green-600 font-bold whitespace-nowrap">{goal.minute || goal.goal_minute}'</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cards Summary */}
      {cards.length > 0 && (
        <div className="bg-yellow-50 rounded-lg p-3 sm:p-4 border border-yellow-200">
          <h4 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-yellow-700 text-sm sm:text-base">
            <Square className="w-3 h-3 sm:w-4 sm:h-4" />
            Kartoni ({cards.length})
          </h4>
          <div className="space-y-2">
            {cards.map((card: any) => (
              <div key={card.card_id} className="flex justify-between items-center p-2 bg-yellow-100 rounded border border-yellow-300">
                <span className="text-xs sm:text-sm font-medium truncate pr-2">
                  {card.player_name || `${card.first_name} ${card.last_name}`}
                </span>
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <span className={`text-xs font-bold ${getCardIconColor(card.card_type)}`}>{card.minute}'</span>
                  <Square className={`w-2 h-2 ${getCardIconColor(card.card_type)}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchEvents;
