
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, Target, Users, Square } from 'lucide-react';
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

  console.log('Match details data:', matchDetails);

  // Helper function to get card color based on type
  const getCardColor = (cardType: string) => {
    const lowerType = cardType.toLowerCase();
    if (lowerType === 'žuti' || lowerType === 'yellow') {
      return 'bg-yellow-100 border-yellow-300';
    }
    if (lowerType === 'crveni' || lowerType === 'red') {
      return 'bg-red-100 border-red-300';
    }
    return 'bg-gray-100 border-gray-300';
  };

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

  // Create chronological timeline of events (goals and cards)
  const createTimeline = () => {
    if (!matchDetails) return [];
    
    const events = [];
    
    // Add goals to timeline
    matchDetails.goals?.forEach((goal: any) => {
      events.push({
        type: 'goal',
        minute: goal.minute,
        player_name: goal.player_name,
        team_name: goal.team_name,
        id: goal.goal_id
      });
    });
    
    // Add cards to timeline
    matchDetails.cards?.forEach((card: any) => {
      events.push({
        type: 'card',
        minute: card.minute,
        player_name: card.player_name,
        team_name: card.team_name,
        card_type: card.card_type,
        id: card.card_id
      });
    });
    
    // Sort by minute, then by type (goals before cards for same minute)
    return events.sort((a, b) => {
      if (a.minute === b.minute) {
        return a.type === 'goal' ? -1 : 1;
      }
      return a.minute - b.minute;
    });
  };

  // Filter players by team
  const getTeamPlayers = (teamId: number) => {
    if (!matchDetails) return [];
    return matchDetails.players?.filter((player: any) => player.team_id === teamId) || [];
  };

  // Get player events (goals and cards)
  const getPlayerEvents = (playerName: string) => {
    if (!matchDetails) return { goals: [], cards: [] };
    
    const goals = matchDetails.goals?.filter((goal: any) => goal.player_name === playerName) || [];
    const cards = matchDetails.cards?.filter((card: any) => card.player_name === playerName) || [];
    
    return { goals, cards };
  };

  // Calculate position on timeline (0-100%)
  const getTimelinePosition = (minute: number) => {
    return Math.min((minute / 40) * 100, 100);
  };

  if (!matchId) return null;

  const timeline = createTimeline();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Match Details
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[80vh] px-6 pb-6">
          {isLoading ? (
            <div className="text-center py-8">Loading match details...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              Error loading match details: {error.message}
            </div>
          ) : matchDetails ? (
            <div className="space-y-6">
              {/* Match Header */}
              <div className="bg-gradient-to-r from-blue-50 via-gray-50 to-red-50 rounded-lg p-6">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                      {matchDetails.category_name || 'Unknown Category'}
                    </span>
                    <span className="capitalize px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                      {matchDetails.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {matchDetails.match_time}
                    </span>
                    <span>{new Date(matchDetails.match_date).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-center mb-4">
                  {matchDetails.home_team_name} vs {matchDetails.away_team_name}
                </h3>
                
                <div className="flex justify-center items-center gap-8">
                  <div className="text-4xl font-bold text-blue-600">
                    {matchDetails.home_score !== null && matchDetails.home_score !== undefined ? matchDetails.home_score : 0}
                  </div>
                  <div className="text-2xl font-bold text-gray-400">-</div>
                  <div className="text-4xl font-bold text-red-600">
                    {matchDetails.away_score !== null && matchDetails.away_score !== undefined ? matchDetails.away_score : 0}
                  </div>
                </div>
              </div>

              {/* Horizontal Timeline */}
              <div className="bg-white rounded-lg border p-6">
                <h3 className="text-lg font-bold text-center mb-6 flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5" />
                  Match Timeline (40 minutes)
                </h3>
                
                <div className="relative">
                  {/* Timeline base */}
                  <div className="w-full h-2 bg-gray-200 rounded-full relative">
                    {/* Halftime marker */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                      <div className="w-1 h-2 bg-gray-400"></div>
                      <div className="text-xs text-gray-600 mt-1 transform -translate-x-1/2 absolute left-1/2">
                        20'
                      </div>
                    </div>
                    
                    {/* Start and end markers */}
                    <div className="absolute -left-2 -top-1 text-xs text-gray-600">0'</div>
                    <div className="absolute -right-2 -top-1 text-xs text-gray-600">40'</div>
                    
                    {/* Events on timeline */}
                    {timeline.map((event: any) => (
                      <div
                        key={`${event.type}-${event.id}`}
                        className="absolute transform -translate-x-1/2"
                        style={{ left: `${getTimelinePosition(event.minute)}%`, top: '-12px' }}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg ${
                          event.type === 'goal' 
                            ? 'bg-green-500' 
                            : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                        }`}>
                          {event.type === 'goal' ? (
                            <Target className="w-3 h-3 text-white" />
                          ) : (
                            <Square className="w-2 h-2 text-white" />
                          )}
                        </div>
                        <div className="text-xs text-center mt-1 font-medium">
                          {event.minute}'
                        </div>
                        <div className="text-xs text-center text-gray-600 max-w-20 overflow-hidden text-ellipsis whitespace-nowrap">
                          {event.player_name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Team Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Home Team Section */}
                <div className="space-y-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <h3 className="text-xl font-bold text-blue-700">{matchDetails.home_team_name}</h3>
                    <div className="text-3xl font-bold text-blue-800 mt-2">
                      {matchDetails.home_score !== null && matchDetails.home_score !== undefined ? matchDetails.home_score : 0}
                    </div>
                  </div>

                  {/* Home Team Players with Events */}
                  {(() => {
                    const homePlayers = getTeamPlayers(matchDetails.home_team_id);
                    return homePlayers.length > 0 && (
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                          <Users className="w-4 h-4" />
                          Squad ({homePlayers.length})
                        </h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {homePlayers.map((player: any) => {
                            const playerEvents = getPlayerEvents(`${player.first_name} ${player.last_name}`);
                            return (
                              <div key={player.player_id} className="flex items-center justify-between p-2 bg-blue-100 rounded border border-blue-300">
                                <span className="text-sm font-medium">
                                  {player.first_name} {player.last_name}
                                </span>
                                <div className="flex items-center gap-1">
                                  {playerEvents.goals.map((goal: any) => (
                                    <div key={goal.goal_id} className="flex items-center gap-1">
                                      <Target className="w-3 h-3 text-green-600" />
                                      <span className="text-xs text-green-600 font-bold">{goal.minute}'</span>
                                    </div>
                                  ))}
                                  {playerEvents.cards.map((card: any) => (
                                    <div key={card.card_id} className="flex items-center gap-1">
                                      <Square className={`w-2 h-2 ${getCardIconColor(card.card_type)}`} />
                                      <span className={`text-xs font-bold ${getCardIconColor(card.card_type)}`}>{card.minute}'</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Away Team Section */}
                <div className="space-y-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg border-2 border-red-200">
                    <h3 className="text-xl font-bold text-red-700">{matchDetails.away_team_name}</h3>
                    <div className="text-3xl font-bold text-red-800 mt-2">
                      {matchDetails.away_score !== null && matchDetails.away_score !== undefined ? matchDetails.away_score : 0}
                    </div>
                  </div>

                  {/* Away Team Players with Events */}
                  {(() => {
                    const awayPlayers = getTeamPlayers(matchDetails.away_team_id);
                    return awayPlayers.length > 0 && (
                      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                        <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                          <Users className="w-4 h-4" />
                          Squad ({awayPlayers.length})
                        </h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {awayPlayers.map((player: any) => {
                            const playerEvents = getPlayerEvents(`${player.first_name} ${player.last_name}`);
                            return (
                              <div key={player.player_id} className="flex items-center justify-between p-2 bg-red-100 rounded border border-red-300">
                                <span className="text-sm font-medium">
                                  {player.first_name} {player.last_name}
                                </span>
                                <div className="flex items-center gap-1">
                                  {playerEvents.goals.map((goal: any) => (
                                    <div key={goal.goal_id} className="flex items-center gap-1">
                                      <Target className="w-3 h-3 text-green-600" />
                                      <span className="text-xs text-green-600 font-bold">{goal.minute}'</span>
                                    </div>
                                  ))}
                                  {playerEvents.cards.map((card: any) => (
                                    <div key={card.card_id} className="flex items-center gap-1">
                                      <Square className={`w-2 h-2 ${getCardIconColor(card.card_type)}`} />
                                      <span className={`text-xs font-bold ${getCardIconColor(card.card_type)}`}>{card.minute}'</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">No match details found</div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetails;
