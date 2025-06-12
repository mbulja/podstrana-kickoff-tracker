
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    
    // Sort by minute
    return events.sort((a, b) => a.minute - b.minute);
  };

  // Filter players by team
  const getTeamPlayers = (teamId: number) => {
    if (!matchDetails) return [];
    return matchDetails.players?.filter((player: any) => player.team_id === teamId) || [];
  };

  // Get team events
  const getTeamEvents = (teamName: string) => {
    if (!matchDetails) return { goals: [], cards: [] };
    
    const goals = matchDetails.goals?.filter((goal: any) => goal.team_name === teamName) || [];
    const cards = matchDetails.cards?.filter((card: any) => card.team_name === teamName) || [];
    
    return { goals, cards };
  };

  if (!matchId) return null;

  const timeline = createTimeline();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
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
            <div className="bg-gradient-to-r from-blue-50 via-gray-50 to-red-50 rounded-lg p-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-center flex-1">
                  {matchDetails.home_team_name} vs {matchDetails.away_team_name}
                </h3>
              </div>
              <div className="flex justify-center items-center gap-8 mt-4">
                <div className="text-4xl font-bold text-blue-600">{matchDetails.home_score || 0}</div>
                <div className="text-2xl font-bold text-gray-400">-</div>
                <div className="text-4xl font-bold text-red-600">{matchDetails.away_score || 0}</div>
              </div>
              <div className="flex items-center justify-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {matchDetails.match_time}
                </span>
                <span>{new Date(matchDetails.match_date).toLocaleDateString()}</span>
                <span className="capitalize px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">{matchDetails.status}</span>
              </div>
            </div>

            {/* Horizontal Layout: Home Team | Timeline | Away Team */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
              {/* Home Team Column */}
              <div className="space-y-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <h3 className="text-xl font-bold text-blue-700">{matchDetails.home_team_name}</h3>
                  <div className="text-3xl font-bold text-blue-800 mt-2">{matchDetails.home_score || 0}</div>
                </div>

                {/* Home Team Events */}
                {(() => {
                  const homeEvents = getTeamEvents(matchDetails.home_team_name);
                  return (homeEvents.goals.length > 0 || homeEvents.cards.length > 0) && (
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-semibold mb-3 text-blue-700">Match Events</h4>
                      <div className="space-y-2">
                        {homeEvents.goals.map((goal: any) => (
                          <div key={goal.goal_id} className="flex items-center gap-2 text-sm p-2 bg-green-100 rounded border border-green-300">
                            <Target className="w-4 h-4 text-green-600" />
                            <span className="flex-1">{goal.player_name}</span>
                            <span className="text-xs font-bold text-gray-600">{goal.minute}'</span>
                          </div>
                        ))}
                        {homeEvents.cards.map((card: any) => (
                          <div key={card.card_id} className={`flex items-center gap-2 text-sm p-2 rounded border ${getCardColor(card.card_type)}`}>
                            <Square className={`w-3 h-3 ${getCardIconColor(card.card_type)}`} />
                            <span className="flex-1">{card.player_name}</span>
                            <span className="text-xs font-bold text-gray-600">{card.minute}'</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Home Team Players */}
                {(() => {
                  const homePlayers = getTeamPlayers(matchDetails.home_team_id);
                  return homePlayers.length > 0 && (
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-semibold mb-3 flex items-center gap-2 text-blue-700">
                        <Users className="w-4 h-4" />
                        Squad ({homePlayers.length})
                      </h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {homePlayers.map((player: any) => (
                          <div key={player.player_id} className="text-sm p-2 bg-blue-100 rounded border border-blue-300">
                            {player.first_name} {player.last_name}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Timeline Column */}
              <div className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-r from-blue-100 to-red-100 rounded-lg border">
                  <h3 className="text-lg font-bold text-gray-800 flex items-center justify-center gap-2">
                    <Clock className="w-5 h-5" />
                    Match Timeline
                  </h3>
                </div>

                {timeline.length > 0 ? (
                  <div className="bg-gray-50 rounded-lg p-4 border">
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {timeline.map((event: any, index: number) => (
                        <div key={`${event.type}-${event.id}`} className="relative">
                          {/* Timeline connector */}
                          {index < timeline.length - 1 && (
                            <div className="absolute left-4 top-10 w-0.5 h-6 bg-gray-300"></div>
                          )}
                          
                          <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                            event.type === 'goal' 
                              ? 'bg-green-50 border-green-200' 
                              : getCardColor(event.card_type)
                          }`}>
                            {/* Event icon */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              event.type === 'goal' 
                                ? 'bg-green-500' 
                                : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            }`}>
                              {event.type === 'goal' ? (
                                <Target className="w-4 h-4 text-white" />
                              ) : (
                                <Square className="w-3 h-3 text-white" />
                              )}
                            </div>
                            
                            {/* Event details */}
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-sm">{event.player_name}</span>
                                <span className="text-xs font-bold text-gray-600">{event.minute}'</span>
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {event.team_name} • {event.type === 'goal' ? 'Goal' : `${event.card_type} Card`}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-6 text-center text-gray-500 border">
                    No events recorded for this match
                  </div>
                )}
              </div>

              {/* Away Team Column */}
              <div className="space-y-4">
                <div className="text-center p-4 bg-red-50 rounded-lg border-2 border-red-200">
                  <h3 className="text-xl font-bold text-red-700">{matchDetails.away_team_name}</h3>
                  <div className="text-3xl font-bold text-red-800 mt-2">{matchDetails.away_score || 0}</div>
                </div>

                {/* Away Team Events */}
                {(() => {
                  const awayEvents = getTeamEvents(matchDetails.away_team_name);
                  return (awayEvents.goals.length > 0 || awayEvents.cards.length > 0) && (
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <h4 className="font-semibold mb-3 text-red-700">Match Events</h4>
                      <div className="space-y-2">
                        {awayEvents.goals.map((goal: any) => (
                          <div key={goal.goal_id} className="flex items-center gap-2 text-sm p-2 bg-green-100 rounded border border-green-300">
                            <Target className="w-4 h-4 text-green-600" />
                            <span className="flex-1">{goal.player_name}</span>
                            <span className="text-xs font-bold text-gray-600">{goal.minute}'</span>
                          </div>
                        ))}
                        {awayEvents.cards.map((card: any) => (
                          <div key={card.card_id} className={`flex items-center gap-2 text-sm p-2 rounded border ${getCardColor(card.card_type)}`}>
                            <Square className={`w-3 h-3 ${getCardIconColor(card.card_type)}`} />
                            <span className="flex-1">{card.player_name}</span>
                            <span className="text-xs font-bold text-gray-600">{card.minute}'</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Away Team Players */}
                {(() => {
                  const awayPlayers = getTeamPlayers(matchDetails.away_team_id);
                  return awayPlayers.length > 0 && (
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <h4 className="font-semibold mb-3 flex items-center gap-2 text-red-700">
                        <Users className="w-4 h-4" />
                        Squad ({awayPlayers.length})
                      </h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {awayPlayers.map((player: any) => (
                          <div key={player.player_id} className="text-sm p-2 bg-red-100 rounded border border-red-300">
                            {player.first_name} {player.last_name}
                          </div>
                        ))}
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
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetails;
