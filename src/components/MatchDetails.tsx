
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
import { createTimeline, getPlayerEvents } from './match/utils';

interface MatchDetailsProps {
  matchId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

// Helper function to format date in Croatian format (dd/mm/yyyy)
const formatCroatianDate = (dateString: string) => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return dateString; // Return original string if invalid
    }
    
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString; // Return original string if error
  }
};

const MatchDetails: React.FC<MatchDetailsProps> = ({ matchId, isOpen, onClose }) => {
  // Try the full details endpoint first, fallback to individual endpoints
  const { data: matchDetails, isLoading, error } = useQuery({
    queryKey: ['matchFullDetails', matchId],
    queryFn: async () => {
      if (!matchId) return null;
      
      console.log('🔍 Fetching match details for ID:', matchId);
      
      try {
        // Try the full details endpoint first
        console.log('🔍 Trying full details endpoint...');
        const fullDetails = await apiClient.get(api.public.getMatchFullDetails(matchId));
        console.log('✅ Full details response received:', fullDetails);
        console.log('🎯 DURATION DEBUG - API Response duration:', fullDetails.duration, 'type:', typeof fullDetails.duration);
        return fullDetails;
      } catch (error) {
        console.log('❌ Full details endpoint failed:', error);
        console.log('🔄 Trying fallback approach...');
        
        // Fallback: get basic match details and additional data separately
        try {
          const [matchData, goals, cards] = await Promise.all([
            apiClient.get(api.public.getMatchDetails(matchId)),
            apiClient.get(api.public.getGoalsByMatch(matchId)).catch(() => []),
            apiClient.get(api.public.getCardsByMatch(matchId)).catch(() => [])
          ]);
          
          console.log('🔄 Fallback match data:', matchData);
          console.log('🔄 Fallback goals:', goals);
          console.log('🔄 Fallback cards:', cards);
          
          return {
            ...matchData,
            goals: goals || [],
            cards: cards || [],
            players: [] // Will be empty but prevents errors
          };
        } catch (fallbackError) {
          console.error('❌ Fallback also failed:', fallbackError);
          throw new Error('Could not fetch match details');
        }
      }
    },
    enabled: !!matchId && isOpen,
  });

  if (!matchId) {
    return null;
  }

  console.log('🎯 === PLAYER FILTERING DEBUG ===');
  console.log('🎯 matchDetails:', matchDetails);
  console.log('🎯 matchDetails.players:', matchDetails?.players);
  console.log('🎯 home_team_id:', matchDetails?.home_team_id, 'type:', typeof matchDetails?.home_team_id);
  console.log('🎯 away_team_id:', matchDetails?.away_team_id, 'type:', typeof matchDetails?.away_team_id);

  const timeline = createTimeline(matchDetails);
  
  // Use the players from matchDetails
  const allPlayers = matchDetails?.players || [];
  console.log('🎯 All players:', allPlayers);

  // Fixed filtering with proper type conversion - exclude "Autogol" players
  const homeTeamPlayersFiltered = allPlayers.filter((player: any) => {
    // Exclude players named "Autogol"
    const playerName = `${player.first_name || ''} ${player.last_name || ''}`.trim();
    if (playerName === 'Autogol' || player.first_name === 'Autogol' || player.last_name === 'Autogol') {
      return false;
    }
    
    console.log('🎯 Player:', player.first_name, player.last_name, 'team_id:', player.team_id, 'type:', typeof player.team_id);
    console.log('🎯 Comparing with home_team_id:', matchDetails?.home_team_id);
    // Convert both to numbers for comparison
    const playerTeamId = Number(player.team_id);
    const homeTeamId = Number(matchDetails?.home_team_id);
    const isHomePlayer = playerTeamId === homeTeamId;
    console.log('🎯 playerTeamId:', playerTeamId, 'homeTeamId:', homeTeamId, 'isHomePlayer:', isHomePlayer);
    return isHomePlayer;
  });
  
  const awayTeamPlayersFiltered = allPlayers.filter((player: any) => {
    // Exclude players named "Autogol"
    const playerName = `${player.first_name || ''} ${player.last_name || ''}`.trim();
    if (playerName === 'Autogol' || player.first_name === 'Autogol' || player.last_name === 'Autogol') {
      return false;
    }
    
    // Convert both to numbers for comparison
    const playerTeamId = Number(player.team_id);
    const awayTeamId = Number(matchDetails?.away_team_id);
    return playerTeamId === awayTeamId;
  });

  console.log('🎯 Home team players after filtering:', homeTeamPlayersFiltered);
  console.log('🎯 Away team players after filtering:', awayTeamPlayersFiltered);
  console.log('🎯 === END PLAYER FILTERING DEBUG ===');

  // Create a bound version of getPlayerEvents
  const getPlayerEventsForMatch = (playerName: string) => getPlayerEvents(matchDetails, playerName);

  // DEBUG: Log all duration related fields
  console.log('🎯 === DURATION DEBUG ===');
  console.log('🎯 matchDetails.duration:', matchDetails?.duration, 'type:', typeof matchDetails?.duration);
  console.log('🎯 matchDetails.match_duration:', matchDetails?.match_duration, 'type:', typeof matchDetails?.match_duration);
  console.log('🎯 matchDetails.game_duration:', matchDetails?.game_duration, 'type:', typeof matchDetails?.game_duration);
  console.log('🎯 matchDetails.time_duration:', matchDetails?.time_duration, 'type:', typeof matchDetails?.time_duration);

  // Get the actual duration from match details - use the duration field that was set when creating the match
  const matchDuration = matchDetails?.duration || 30; // Default to 30 if no duration is set
  console.log('🎯 Final matchDuration:', matchDuration);
  console.log('🎯 === END DURATION DEBUG ===');

  // Format the match details with Croatian date format
  const formattedMatchDetails = matchDetails ? {
    ...matchDetails,
    match_date: formatCroatianDate(matchDetails.match_date)
  } : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] h-[95vh] p-0 m-2 sm:m-4">
        <DialogHeader className="p-4 sm:p-6 pb-0 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Target className="w-4 h-4 sm:w-5 sm:h-5" />
            Detalji utakmice
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6 pb-4 sm:pb-6">
          {isLoading ? (
            <div className="text-center py-8">Učitavanje detalja utakmice...</div>
          ) : error ? (
            <div className="text-center py-8 text-red-600">
              <div className="mb-2">Greška pri učitavanju detalja utakmice:</div>
              <div className="text-sm bg-red-50 p-4 rounded">{error.message}</div>
            </div>
          ) : formattedMatchDetails ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Match Header */}
              <MatchHeader matchDetails={formattedMatchDetails} />

              {/* Timeline */}
              <MatchTimeline 
                timeline={timeline} 
                duration={matchDuration}
                homeTeamName={formattedMatchDetails.home_team_name}
                awayTeamName={formattedMatchDetails.away_team_name}
              />

              {/* Goals and Cards Summary */}
              <MatchEvents 
                goals={formattedMatchDetails.goals || []} 
                cards={formattedMatchDetails.cards || []} 
              />

              {/* Team Squads with Events - Responsive Layout */}
              {/* Domaći tim uvijek lijevo, gostujući desno */}
              {(homeTeamPlayersFiltered.length > 0 || awayTeamPlayersFiltered.length > 0) && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                  {/* Domaći tim (lijevo) */}
                  {homeTeamPlayersFiltered.length > 0 && (
                    <div className="order-1">
                      <TeamSquad
                        teamName={formattedMatchDetails.home_team_name}
                        players={homeTeamPlayersFiltered}
                        teamColor="blue"
                        getPlayerEvents={getPlayerEventsForMatch}
                      />
                    </div>
                  )}

                  {/* Gostujući tim (desno) */}
                  {awayTeamPlayersFiltered.length > 0 && (
                    <div className="order-2">
                      <TeamSquad
                        teamName={formattedMatchDetails.away_team_name}
                        players={awayTeamPlayersFiltered}
                        teamColor="red"
                        getPlayerEvents={getPlayerEventsForMatch}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* No events message */}
              {timeline.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-sm sm:text-base">Za ovu utakmicu još nisu zabilježeni golovi ili kartoni.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">Detalji utakmice nisu pronađeni</div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetails;
