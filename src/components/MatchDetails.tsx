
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
  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['matchFullDetails', matchId],
    queryFn: async () => {
      if (!matchId) return null;
      
      console.log('Fetching match details for ID:', matchId);
      
      try {
        // Try the full details endpoint first
        console.log('Trying full details endpoint...');
        const fullDetails = await apiClient.get(api.public.getMatchFullDetails(matchId));
        console.log('Full details response:', fullDetails);
        return fullDetails;
      } catch (error) {
        console.log('Full details endpoint failed:', error);
        console.log('Trying fallback approach...');
        
        // Fallback: get basic match details and additional data separately
        try {
          const [matchData, goals, cards] = await Promise.all([
            apiClient.get(api.public.getMatchDetails(matchId)),
            apiClient.get(api.public.getGoalsByMatch(matchId)).catch(() => []),
            apiClient.get(api.public.getCardsByMatch(matchId)).catch(() => [])
          ]);
          
          console.log('Fallback match data:', matchData);
          console.log('Fallback goals:', goals);
          console.log('Fallback cards:', cards);
          
          return {
            ...matchData,
            goals: goals || [],
            cards: cards || [],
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

  console.log('Match details data:', matchDetails);

  if (!matchId) return null;

  const timeline = createTimeline(matchDetails);
  const homeTeamPlayers = getTeamPlayers(matchDetails, matchDetails?.home_team_id);
  const awayTeamPlayers = getTeamPlayers(matchDetails, matchDetails?.away_team_id);

  // Create a bound version of getPlayerEvents
  const getPlayerEventsForMatch = (playerName: string) => getPlayerEvents(matchDetails, playerName);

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
              <div className="mb-2">Error loading match details:</div>
              <div className="text-sm bg-red-50 p-4 rounded">{error.message}</div>
              <div className="text-xs mt-2 text-gray-500">
                This might be because the match details endpoint returned "Utakmica nije pronađena" or another backend error.
              </div>
            </div>
          ) : matchDetails ? (
            <div className="space-y-6">
              {/* Match Header */}
              <MatchHeader matchDetails={matchDetails} />

              {/* Timeline */}
              <MatchTimeline timeline={timeline} />

              {/* Goals and Cards Summary */}
              <MatchEvents 
                goals={matchDetails.goals || []} 
                cards={matchDetails.cards || []} 
              />

              {/* Team Squads with Events - Side by Side Layout */}
              {matchDetails.players && matchDetails.players.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Home Team Players - Left Side */}
                  <TeamSquad
                    teamName={matchDetails.home_team_name}
                    players={homeTeamPlayers}
                    teamColor="blue"
                    getPlayerEvents={getPlayerEventsForMatch}
                  />

                  {/* Away Team Players - Right Side */}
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
                  <p>No goals or cards recorded for this match yet.</p>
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
