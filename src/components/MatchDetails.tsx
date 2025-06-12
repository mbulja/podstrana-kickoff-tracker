
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Clock, Target, Users, AlertTriangle, Square } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';

interface MatchDetailsProps {
  matchId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const MatchDetails: React.FC<MatchDetailsProps> = ({ matchId, isOpen, onClose }) => {
  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['matchFullDetails', matchId],
    queryFn: () => matchId ? apiClient.get(api.public.getMatchFullDetails(matchId)) : null,
    enabled: !!matchId && isOpen,
  });

  // Helper function to get card color based on type
  const getCardColor = (cardType: string) => {
    const lowerType = cardType.toLowerCase();
    if (lowerType === 'žuti' || lowerType === 'yellow') {
      return 'bg-yellow-50 text-yellow-500';
    }
    if (lowerType === 'crveni' || lowerType === 'red') {
      return 'bg-red-50 text-red-500';
    }
    return 'bg-gray-50 text-gray-500';
  };

  if (!matchId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Match Details
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8">Loading match details...</div>
        ) : error ? (
          <div className="text-center py-8 text-red-600">
            Error loading match details: {error.message}
          </div>
        ) : matchDetails ? (
          <div className="space-y-6">
            {/* Match Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                  {matchDetails.home_team_name} vs {matchDetails.away_team_name}
                </h3>
                <div className="text-2xl font-bold">
                  {matchDetails.home_score || 0} - {matchDetails.away_score || 0}
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {matchDetails.match_time}
                </span>
                <span>{new Date(matchDetails.match_date).toLocaleDateString()}</span>
                <span className="capitalize">{matchDetails.status}</span>
              </div>
            </div>

            {/* Goals */}
            {matchDetails.goals && matchDetails.goals.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Goals
                </h4>
                <div className="space-y-2">
                  {matchDetails.goals.map((goal: any) => (
                    <div key={goal.goal_id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <span className="font-medium">{goal.player_name}</span>
                        <span className="text-sm text-gray-600 ml-2">({goal.team_name})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{goal.minute}'</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cards */}
            {matchDetails.cards && matchDetails.cards.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Cards
                </h4>
                <div className="space-y-2">
                  {matchDetails.cards.map((card: any) => (
                    <div key={card.card_id} className={`flex items-center justify-between p-3 rounded-lg ${getCardColor(card.card_type)}`}>
                      <div>
                        <span className="font-medium">{card.player_name}</span>
                        <span className="text-sm text-gray-600 ml-2">({card.team_name})</span>
                        <span className="text-sm text-gray-600 ml-2">- {card.card_type}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Square className={`w-4 h-4 ${getCardColor(card.card_type).split(' ')[1]}`} />
                        <span className="font-medium">{card.minute}'</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Players */}
            {matchDetails.players && matchDetails.players.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Players
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium mb-2">{matchDetails.home_team_name}</h5>
                    <div className="space-y-1">
                      {matchDetails.players
                        .filter((player: any) => player.team_id === matchDetails.home_team_id)
                        .map((player: any) => (
                          <div key={player.player_id} className="text-sm p-2 bg-blue-50 rounded">
                            {player.first_name} {player.last_name}
                          </div>
                        ))}
                    </div>
                  </div>
                  <div>
                    <h5 className="font-medium mb-2">{matchDetails.away_team_name}</h5>
                    <div className="space-y-1">
                      {matchDetails.players
                        .filter((player: any) => player.team_id === matchDetails.away_team_id)
                        .map((player: any) => (
                          <div key={player.player_id} className="text-sm p-2 bg-red-50 rounded">
                            {player.first_name} {player.last_name}
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">No match details found</div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetails;
