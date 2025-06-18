
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Target } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api, apiClient } from '../lib/api';
import MatchHeader from './match/MatchHeader';
import MatchTimeline from './match/MatchTimeline';
import MatchEvents from './match/MatchEvents';
import TeamSquad from './match/TeamSquad';
import { createTimeline, getPlayerEvents, getTeamPlayers } from './match/utils';

interface MatchDetailsProps {
  matchId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

const MatchDetails: React.FC<MatchDetailsProps> = ({ matchId, isOpen, onClose }) => {
  // Try the full details endpoint first, fallback to individual endpoints
  const { data: matchDetailsResponse, isLoading, error } = useQuery({
    queryKey: ['matchFullDetails', matchId],
    queryFn: async () => {
      if (!matchId) return null;
      
      console.log('Fetching match details for ID:', matchId);
      
      try {
        // Try the full details endpoint first
        console.log('Trying full details endpoint...');
        const fullDetails = await apiClient.get(api.public.getMatchFullDetails(matchId));
        console.log('Full details response:', fullDetails);
        return fullDetails.data;
      } catch (error) {
        console.log('Full details endpoint failed:', error);
        console.log('Trying fallback approach...');
        
        // Fallback: get basic match details and additional data separately
        try {
          const [matchData, goals, cards] = await Promise.all([
            apiClient.get(api.public.getMatchDetails(matchId)),
            apiClient.get(api.public.getGoalsByMatch(matchId)).catch(() => ({ data: [] })),
            apiClient.get(api.public.getCardsByMatch(matchId)).catch(() => ({ data: [] }))
          ]);
          
          console.log('Fallback match data:', matchData);
          console.log('Fallback goals:', goals);
          console.log('Fallback cards:', cards);
          
          return {
            ...matchData.data,
            goals: goals.data || [],
            cards: cards.data || [],
            players: [] // Will be empty but prevents errors
          };
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
          throw new Error('Could not fetch match details');
        }
      }
    },
    enabled: !!matchId && isOpen,
  });

  const matchDetails = matchDetailsResponse;

  console.log('Match details data:', matchDetails);
  console.log('Raw match details response from backend:', JSON.stringify(matchDetails, null, 2));

  if (!matchId) return null;

  const timeline = createTimeline(matchDetails);
  const homeTeamPlayers = getTeamPlayers(matchDetails, matchDetails?.home_team_id);
  const awayTeamPlayers = getTeamPlayers(matchDetails, matchDetails?.away_team_id);

  // Create a bound version of getPlayerEvents
  const getPlayerEventsForMatch = (playerName: string) => getPlayerEvents(matchDetails, playerName);

  // Get the actual duration from match details - check all possible field names and add extensive debugging
  console.log('=== DURATION DEBUGGING ===');
  console.log('Full match details object:', matchDetails);
  console.log('Available properties:', Object.keys(matchDetails || {}));
  console.log('Duration field:', matchDetails?.duration);
  console.log('Match_duration field:', matchDetails?.match_duration);
  console.log('Game_duration field:', matchDetails?.game_duration);
  console.log('Time_duration field:', matchDetails?.time_duration);
  
  const matchDuration = matchDetails?.duration || matchDetails?.match_duration || matchDetails?.game_duration || matchDetails?.time_duration || 40;
  console.log('Final match duration used:', matchDuration);
  console.log('=== END DURATION DEBUGGING ===');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] h-[95vh] p-0 m-2 sm:m-4">
        <DialogHeader className="p-4 sm:p-6 pb-0 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            Match Details
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6 pb-4 sm:pb-6">
          {isLoading ? (
            <div className="text-center py-8">Loading match details...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              <div className="mb-2">Error loading match details:</div>
              <div className="text-sm bg-red-50 p-4 rounded">{error.message}</div>
              <div className="text-xs mt-2 text-gray-500">
                This might be because the match details endpoint returned "Utakmica nije pronađena" or another backend error.
              </div>
            </div>
          ) : matchDetails ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Match Header */}
              <MatchHeader matchDetails={matchDetails} />

              {/* Timeline */}
              <MatchTimeline 
                timeline={timeline} 
                duration={matchDuration}
              />

              {/* Goals and Cards Summary */}
              <MatchEvents 
                goals={matchDetails.goals || []} 
                cards={matchDetails.cards || []} 
              />

              {/* Team Squads with Events - Responsive Layout */}
              {matchDetails.players && matchDetails.players.length > 0 && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                  {/* Home Team Players - Left Side on Desktop, Top on Mobile */}
                  <TeamSquad
                    teamName={matchDetails.home_team_name}
                    players={homeTeamPlayers}
                    teamColor="blue"
                    getPlayerEvents={getPlayerEventsForMatch}
                  />

                  {/* Away Team Players - Right Side on Desktop, Bottom on Mobile */}
                  <TeamSquad
                    teamName={matchDetails.away_team_name}
                    players={awayTeamPlayers}
                    teamColor="red"
                    getPlayerEvents={getPlayerEventsForMatch}
                  />
                </div>
              )}

              {/* No events message */}
              {timeline.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm sm:text-base">No goals or cards recorded for this match yet.</p>
                </div>
              )}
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
