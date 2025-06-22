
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
        console.log('🎯 Players in response:', fullDetails?.players);
        console.log('🎯 Players array length:', fullDetails?.players?.length);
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

  console.log('🔍 Match details state:', matchDetails);
  console.log('🔍 Raw JSON:', JSON.stringify(matchDetails, null, 2));

  if (!matchId) {
    console.log('❌ No matchId provided');
    return null;
  }

  // DETAILED DEBUGGING FOR PLAYERS
  console.log('🎯 === PLAYER DEBUGGING START ===');
  console.log('🎯 matchDetails exists:', !!matchDetails);
  console.log('🎯 matchDetails.players exists:', !!matchDetails?.players);
  console.log('🎯 matchDetails.players type:', typeof matchDetails?.players);
  console.log('🎯 matchDetails.players is array:', Array.isArray(matchDetails?.players));
  console.log('🎯 matchDetails.players length:', matchDetails?.players?.length);
  console.log('🎯 All players raw data:', matchDetails?.players);
  console.log('🎯 Home team ID:', matchDetails?.home_team_id);
  console.log('🎯 Away team ID:', matchDetails?.away_team_id);

  const timeline = createTimeline(matchDetails);
  
  // Use the players from matchDetails instead of fetching separately
  const allPlayers = matchDetails?.players || [];
  console.log('🎯 All players after assignment:', allPlayers);
  
  const homeTeamPlayersFiltered = allPlayers.filter((player: any) => {
    console.log('🎯 Checking player for home team:', player, 'player.team_id:', player.team_id, 'home_team_id:', matchDetails?.home_team_id);
    return player.team_id === matchDetails?.home_team_id;
  });
  
  const awayTeamPlayersFiltered = allPlayers.filter((player: any) => {
    console.log('🎯 Checking player for away team:', player, 'player.team_id:', player.team_id, 'away_team_id:', matchDetails?.away_team_id);
    return player.team_id === matchDetails?.away_team_id;
  });

  console.log('🎯 Home team players filtered result:', homeTeamPlayersFiltered);
  console.log('🎯 Away team players filtered result:', awayTeamPlayersFiltered);
  console.log('🎯 === PLAYER DEBUGGING END ===');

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
              <div className="text-xs mt-2 text-gray-500">
                Ovo se može dogoditi jer endpoint za detalje utakmice vraća "Utakmica nije pronađena" ili drugu grešku s pozadine.
              </div>
            </div>
          ) : formattedMatchDetails ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Match Header */}
              <MatchHeader matchDetails={formattedMatchDetails} />

              {/* Timeline */}
              <MatchTimeline 
                timeline={timeline} 
                duration={matchDuration}
              />

              {/* Goals and Cards Summary */}
              <MatchEvents 
                goals={formattedMatchDetails.goals || []} 
                cards={formattedMatchDetails.cards || []} 
              />

              {/* EXTRA DEBUG INFO FOR PLAYERS */}
              <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
                <h4 className="font-bold text-yellow-800 mb-2">🐛 DEBUG INFO - PLAYERS</h4>
                <div className="text-xs space-y-1">
                  <div>Total players from API: {(matchDetails?.players || []).length}</div>
                  <div>Home team ID: {matchDetails?.home_team_id}</div>
                  <div>Away team ID: {matchDetails?.away_team_id}</div>
                  <div>Home filtered count: {homeTeamPlayersFiltered.length}</div>
                  <div>Away filtered count: {awayTeamPlayersFiltered.length}</div>
                  <div>Raw players data: {JSON.stringify(matchDetails?.players || [])}</div>
                </div>
              </div>

              {/* Team Squads with Events - Responsive Layout */}
              {(homeTeamPlayersFiltered.length > 0 || awayTeamPlayersFiltered.length > 0) && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                  {/* Home Team Players - Left Side on Desktop, Top on Mobile */}
                  {homeTeamPlayersFiltered.length > 0 && (
                    <TeamSquad
                      teamName={formattedMatchDetails.home_team_name}
                      players={homeTeamPlayersFiltered}
                      teamColor="blue"
                      getPlayerEvents={getPlayerEventsForMatch}
                    />
                  )}

                  {/* Away Team Players - Right Side on Desktop, Bottom on Mobile */}
                  {awayTeamPlayersFiltered.length > 0 && (
                    <TeamSquad
                      teamName={formattedMatchDetails.away_team_name}
                      players={awayTeamPlayersFiltered}
                      teamColor="red"
                      getPlayerEvents={getPlayerEventsForMatch}
                    />
                  )}
                </div>
              )}

              {/* Debug info for players */}
              {homeTeamPlayersFiltered.length === 0 && awayTeamPlayersFiltered.length === 0 && (
                <div className="text-center py-4 text-gray-500 bg-gray-50 rounded">
                  <p className="text-sm">Igrači nisu pronađeni za ovu utakmicu</p>
                  <div className="text-xs mt-2">
                    Home team ID: {formattedMatchDetails.home_team_id} | 
                    Away team ID: {formattedMatchDetails.away_team_id}
                  </div>
                  <div className="text-xs mt-1">
                    Total players from API: {(matchDetails?.players || []).length} | 
                    Home filtered: {homeTeamPlayersFiltered.length} | 
                    Away filtered: {awayTeamPlayersFiltered.length}
                  </div>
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
