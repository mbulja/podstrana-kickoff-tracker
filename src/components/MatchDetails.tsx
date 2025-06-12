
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

  // Helper function to get card icon color
  const getCardIconColor = (cardType: string) => {
    const lowerType = cardType.toLowerCase();
    if (lowerType === 'žuti' || lowerType === 'yellow') {
      return 'text-yellow-500';
    }
    if (lowerType === 'crveni' || lowerType === 'red') {
      return 'text-red-500';
    }
    return 'text-gray-500';
  };

  // Filter data by team
  const getTeamData = (teamId: number, teamName: string) => {
    if (!matchDetails) return { goals: [], cards: [], players: [] };
    
    const goals = matchDetails.goals?.filter((goal: any) => goal.team_name === teamName) || [];
    const cards = matchDetails.cards?.filter((card: any) => card.team_name === teamName) || [];
    const players = matchDetails.players?.filter((player: any) => player.team_id === teamId) || [];
    
    return { goals, cards, players };
  };

  if (!matchId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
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
            {/* Match Header */}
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

            {/* Teams Side by Side */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Home Team */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-blue-600">{matchDetails.home_team_name}</h3>
                  <div className="text-3xl font-bold text-blue-800 mt-1">{matchDetails.home_score || 0}</div>
                </div>

                {/* Home Team Goals */}
                {(() => {
                  const homeTeamData = getTeamData(matchDetails.home_team_id, matchDetails.home_team_name);
                  return (
                    <>
                      {homeTeamData.goals.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                            <Target className="w-4 h-4" />
                            Goals ({homeTeamData.goals.length})
                          </h4>
                          <div className="space-y-2">
                            {homeTeamData.goals.map((goal: any) => (
                              <div key={goal.goal_id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                                <span className="font-medium text-sm">{goal.player_name}</span>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3 h-3 text-gray-500" />
                                  <span className="font-medium text-sm">{goal.minute}'</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Home Team Cards */}
                      {homeTeamData.cards.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                            <AlertTriangle className="w-4 h-4" />
                            Cards ({homeTeamData.cards.length})
                          </h4>
                          <div className="space-y-2">
                            {homeTeamData.cards.map((card: any) => (
                              <div key={card.card_id} className={`flex items-center justify-between p-2 rounded ${getCardColor(card.card_type)}`}>
                                <div className="flex items-center gap-2">
                                  <Square className={`w-3 h-3 ${getCardIconColor(card.card_type)}`} />
                                  <span className="font-medium text-sm">{card.player_name}</span>
                                </div>
                                <span className="font-medium text-sm">{card.minute}'</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Home Team Players */}
                      {homeTeamData.players.length > 0 && (
                        <div className="bg-blue-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                            <Users className="w-4 h-4" />
                            Players ({homeTeamData.players.length})
                          </h4>
                          <div className="space-y-1">
                            {homeTeamData.players.map((player: any) => (
                              <div key={player.player_id} className="text-sm p-2 bg-blue-100 rounded">
                                {player.first_name} {player.last_name}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Away Team */}
              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-red-600">{matchDetails.away_team_name}</h3>
                  <div className="text-3xl font-bold text-red-800 mt-1">{matchDetails.away_score || 0}</div>
                </div>

                {/* Away Team Goals */}
                {(() => {
                  const awayTeamData = getTeamData(matchDetails.away_team_id, matchDetails.away_team_name);
                  return (
                    <>
                      {awayTeamData.goals.length > 0 && (
                        <div className="bg-red-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                            <Target className="w-4 h-4" />
                            Goals ({awayTeamData.goals.length})
                          </h4>
                          <div className="space-y-2">
                            {awayTeamData.goals.map((goal: any) => (
                              <div key={goal.goal_id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                                <span className="font-medium text-sm">{goal.player_name}</span>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3 h-3 text-gray-500" />
                                  <span className="font-medium text-sm">{goal.minute}'</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Away Team Cards */}
                      {awayTeamData.cards.length > 0 && (
                        <div className="bg-red-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                            <AlertTriangle className="w-4 h-4" />
                            Cards ({awayTeamData.cards.length})
                          </h4>
                          <div className="space-y-2">
                            {awayTeamData.cards.map((card: any) => (
                              <div key={card.card_id} className={`flex items-center justify-between p-2 rounded ${getCardColor(card.card_type)}`}>
                                <div className="flex items-center gap-2">
                                  <Square className={`w-3 h-3 ${getCardIconColor(card.card_type)}`} />
                                  <span className="font-medium text-sm">{card.player_name}</span>
                                </div>
                                <span className="font-medium text-sm">{card.minute}'</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Away Team Players */}
                      {awayTeamData.players.length > 0 && (
                        <div className="bg-red-50 rounded-lg p-4">
                          <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                            <Users className="w-4 h-4" />
                            Players ({awayTeamData.players.length})
                          </h4>
                          <div className="space-y-1">
                            {awayTeamData.players.map((player: any) => (
                              <div key={player.player_id} className="text-sm p-2 bg-red-100 rounded">
                                {player.first_name} {player.last_name}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">No match details found</div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetails;
