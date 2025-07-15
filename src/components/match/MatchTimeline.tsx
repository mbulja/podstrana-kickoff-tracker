import React, { useState } from 'react';
import { Clock, Target, Square, X } from 'lucide-react';

interface TimelineEvent {
  id: string | number;
  minute: number;
  type: 'goal' | 'card';
  player_name: string;
  team_name: string;
  card_type?: string | number;
  scoreAfter?: string;
  is_own_goal?: boolean;
}

interface MatchTimelineProps {
  timeline: TimelineEvent[];
  duration?: number;
  homeTeamName?: string;
  awayTeamName?: string;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({ 
  timeline, 
  duration = 40, 
  homeTeamName, 
  awayTeamName 
}) => {
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);

  if (!timeline || timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);
  
  // Sort events by minute
  const sortedTimeline = [...timeline].sort((a, b) => a.minute - b.minute);

  // Get all unique team names to determine home/away positioning
  const allTeams = [...new Set(timeline.map(e => e.team_name))];
  
  // Use provided team names if available, otherwise fallback to timeline order
  const homeTeam = homeTeamName || allTeams[0]; // Use provided home team
  const awayTeam = awayTeamName || allTeams[1]; // Use provided away team

  // Helper function to get the team that benefits from the goal (including own goals)
  const getBeneficiaryTeam = (event: TimelineEvent) => {
    if (event.is_own_goal) {
      // For own goals, find the opposite team
      return allTeams.find(team => team !== event.team_name) || 'Suprotna ekipa';
    }
    return event.team_name;
  };

  // Helper function to get scoring explanation - CORRECTED
  const getScoringExplanation = (event: TimelineEvent) => {
    if (event.is_own_goal) {
      const beneficiaryTeam = getBeneficiaryTeam(event);
      return `${beneficiaryTeam} zabija autogolom`;
    }
    return `${event.player_name} zabija gol`;
  };

  // Helper function to get event description - show just player name for both goals and cards
  const getEventDescription = (event: TimelineEvent) => {
    return event.player_name;
  };

  // Helper function to check card types safely
  const isYellowCard = (event: TimelineEvent) => {
    if (event.type !== 'card') return false;
    const cardTypeStr = String(event.card_type || '').toLowerCase();
    return cardTypeStr === 'žuti' || 
           cardTypeStr === 'yellow' ||
           event.card_type === '1' ||
           event.card_type === 1;
  };

  const isRedCard = (event: TimelineEvent) => {
    if (event.type !== 'card') return false;
    const cardTypeStr = String(event.card_type || '').toLowerCase();
    return cardTypeStr === 'crveni' || 
           cardTypeStr === 'red' ||
           event.card_type === '2' ||
           event.card_type === 2;
  };

  // Calculate running score for each goal with FIXED autogol logic
  const timelineWithScores = sortedTimeline.map((event, index) => {
    if (event.type === 'goal') {
      let homeScore = 0;
      let awayScore = 0;
      
      // Go through all goals up to current position and count correctly
      for (let i = 0; i <= index; i++) {
        if (sortedTimeline[i].type === 'goal') {
          const goalEvent = sortedTimeline[i];
          
          // FIXED: Determine which team actually gets the point
          let scoringTeam;
          if (goalEvent.is_own_goal) {
            // For own goals, the OPPOSITE team gets the point
            scoringTeam = allTeams.find(team => team !== goalEvent.team_name);
          } else {
            // For regular goals, the scoring team gets the point
            scoringTeam = goalEvent.team_name;
          }
          
          // Add point to correct team
          if (scoringTeam === homeTeam) {
            homeScore++;
          } else if (scoringTeam === awayTeam) {
            awayScore++;
          }
        }
      }
      
      return {
        ...event,
        scoreAfter: `${homeScore}:${awayScore}`
      };
    }
    return event;
  });

  // Group events by minute for positioning
  const eventsByMinute = timelineWithScores.reduce((acc, event) => {
    if (!acc[event.minute]) {
      acc[event.minute] = [];
    }
    acc[event.minute].push(event);
    return acc;
  }, {} as Record<number, TimelineEvent[]>);

  // Debug logging for troubleshooting
  console.log('=== TIMELINE DEBUG ===');
  console.log('Timeline events:', timeline);
  console.log('Events by minute:', eventsByMinute);
  
  // Specific debug for cards
  const cards = timeline.filter(e => e.type === 'card');
  console.log('All cards:', cards);
  cards.forEach((card, index) => {
    console.log(`Card ${index + 1} - Minute: ${card.minute}, Type: "${card.card_type}", Raw type: `, card.card_type, typeof card.card_type);
  });

  // Create positioned events for timeline markers
  const positionedEvents = Object.entries(eventsByMinute).map(([minute, events]) => {
    const position = Math.min((parseInt(minute) / duration) * 100, 100);
    return {
      minute: parseInt(minute),
      position,
      events
    };
  });

  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
  };

  const closePopup = () => {
    setSelectedEvent(null);
  };

  return (
    <div className="bg-white rounded-lg border p-6 relative">
      <h3 className="text-lg font-bold text-center mb-8 flex items-center justify-center gap-2">
        <Clock className="w-5 h-5" />
        Tijek utakmice
      </h3>
      
      <div className="space-y-6">
        {/* Timeline Bar */}
        <div className="relative">
          <div className="w-full h-3 bg-gradient-to-r from-green-400 via-yellow-400 to-red-400 rounded-full shadow-sm"></div>
          
          {/* Time markers */}
          <div className="flex justify-between mt-3 text-sm font-medium text-gray-700">
            <span className="bg-white px-2 py-1 rounded shadow-sm">0'</span>
            <span className="bg-white px-2 py-1 rounded shadow-sm">{halfTime}'</span>
            <span className="bg-white px-2 py-1 rounded shadow-sm">{duration}'</span>
          </div>
          
          {/* Event markers on timeline */}
          {positionedEvents.map((minuteGroup, groupIndex) => {
            const hasMultipleEvents = minuteGroup.events.length > 1;
            let microOffset = 0;
            
            // For multiple events in same minute, apply small staggered offset
            if (hasMultipleEvents) {
              microOffset = (groupIndex % 2 === 0 ? -0.3 : 0.3);
            }
            
            // Check for overlaps with previous minute groups and add mobile-specific offset
            for (let i = 0; i < groupIndex; i++) {
              const prevGroup = positionedEvents[i];
              const distance = Math.abs(minuteGroup.position - prevGroup.position);
              
              // More aggressive overlap detection for mobile (less than 4% apart)
              // and check if current group has events that would conflict
              if (distance < 4) {
                const isLaterMinute = minuteGroup.minute > prevGroup.minute;
                const prevHasMultiple = prevGroup.events.length > 1;
                
                // If previous minute has multiple events, later minutes need more space
                if (isLaterMinute && prevHasMultiple) {
                  microOffset += 4.0; // Significant offset for mobile visibility
                } else if (isLaterMinute) {
                  microOffset += 4.0; // Standard offset for later minutes
                }
              }
            }
            
            return (
              <div
                key={`minute-${minuteGroup.minute}`}
                className="absolute transform -translate-x-1/2"
                style={{ 
                  left: `${Math.max(2, Math.min(98, minuteGroup.position + microOffset))}%`, 
                  top: '-12px',
                  zIndex: hasMultipleEvents ? 20 + groupIndex : 10 + groupIndex
                }}
              >
                <div className={`flex items-center ${minuteGroup.events.length > 2 ? 'flex-wrap justify-center gap-0.5 max-w-[60px]' : minuteGroup.events.length > 1 ? 'gap-0.5 max-w-[52px]' : 'gap-1 max-w-[40px]'}`}>
                  {minuteGroup.events.map((event, eventIndex) => {
                  // Debug logging specifically for 30-minute events
                  if (event.minute === 30) {
                    console.log(`30-minute event ${eventIndex}:`, event);
                    console.log(`30-minute card type raw:`, event.card_type);
                    console.log(`30-minute card type typeof:`, typeof event.card_type);
                  }
                  
                  // Use the same card detection functions as the rest of the component
                  const isYellowCardEvent = isYellowCard(event);
                  const isRedCardEvent = isRedCard(event);

                  if (event.minute === 30) {
                    console.log(`30-minute - Is yellow: ${isYellowCardEvent}, Is red: ${isRedCardEvent}`);
                  }
                  
                  return (
                    <div
                      key={`event-${event.type}-${event.id}-${eventIndex}`}
                      className={`${minuteGroup.events.length > 2 ? 'w-3 h-3' : 'w-4 h-4'} rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform ${
                        event.type === 'goal' 
                          ? 'bg-green-500 hover:bg-green-600' 
                          : isYellowCardEvent
                            ? 'bg-yellow-500 hover:bg-yellow-600'
                            : 'bg-red-500 hover:bg-red-600'
                      }`}
                      onClick={() => handleEventClick(event)}
                      onMouseEnter={() => setSelectedEvent(event)}
                      onMouseLeave={() => setSelectedEvent(null)}
                      title={`${event.minute}' - ${getEventDescription(event)} - ${event.type === 'card' ? event.card_type : ''}`}
                    />
                  );
                  })}
                </div>
                {/* Minute label below events */}
                <div className="text-xs font-medium text-gray-600 text-center mt-1 bg-white px-1 rounded shadow-sm">
                  {minuteGroup.minute}'
                </div>
              </div>
            );
          })}
        </div>

        {/* Events List */}
        <div className="space-y-4">
          {timelineWithScores.map((event, index) => (
            <div
              key={`event-list-${event.type}-${event.id}-${index}`}
              className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              onClick={() => handleEventClick(event)}
            >
              {/* Time Badge */}
              <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm">
                {event.minute}'
              </div>

              {/* Event Icon */}
              <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${
                event.type === 'goal' 
                  ? 'bg-green-500' 
                  : isYellowCard(event)
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}>
                {event.type === 'goal' ? (
                  <Target className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                ) : (
                  <Square className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                )}
              </div>

              {/* Event Details - Improved mobile layout */}
              <div className="flex-grow min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 mb-1">
                  <span className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                    {getEventDescription(event)}
                  </span>
                  <div className="flex items-center gap-2 mt-1 sm:mt-0">
                    {event.type === 'goal' && event.scoreAfter && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">
                        {event.scoreAfter}
                      </span>
                    )}
                     {event.type === 'card' && (
                       <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                         isYellowCard(event)
                           ? 'bg-yellow-100 text-yellow-800'
                           : 'bg-red-100 text-red-800'
                       }`}>
                         {event.card_type}
                       </span>
                     )}
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-gray-600 truncate">
                  {event.is_own_goal ? `${event.team_name} - autogol` : event.team_name}
                </div>
              </div>

              {/* Event Type - Always visible on right */}
              <div className={`flex-shrink-0 px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs font-bold text-white ${
                event.type === 'goal' 
                  ? 'bg-green-600' 
                  : isYellowCard(event)
                    ? 'bg-yellow-600'
                    : 'bg-red-600'
              }`}>
                {event.type === 'goal' ? 'GOL' : 'KARTON'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Event Popup - shows on hover or click - positioned lower */}
      {selectedEvent && (
        <div className="absolute top-40 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-xl border p-4 z-10 min-w-64">
          <div className="flex justify-between items-start mb-3">
            <h4 className="text-sm font-bold text-gray-900">Detalji događaja</h4>
            <button
              onClick={closePopup}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                selectedEvent.type === 'goal' 
                  ? 'bg-green-500' 
                  : isYellowCard(selectedEvent)
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}>
                {selectedEvent.type === 'goal' ? (
                  <Target className="w-3 h-3 text-white" />
                ) : (
                  <Square className="w-2 h-2 text-white" />
                )}
              </div>
              <div>
                <div className="font-medium text-gray-900 text-sm">
                  {selectedEvent.type === 'goal' ? (selectedEvent.is_own_goal ? 'Autogol' : 'Gol') : 'Karton'}
                </div>
                <div className="text-xs text-gray-600">
                  {selectedEvent.minute}. minuta
                </div>
              </div>
            </div>
            
            <div className="border-t pt-2">
              <div className="font-medium text-gray-900 text-sm mb-1">
                {getEventDescription(selectedEvent)}
              </div>
              <div className="text-xs text-gray-600 mb-2">
                {selectedEvent.is_own_goal ? `${selectedEvent.team_name} - autogol` : selectedEvent.team_name}
              </div>
              
              {selectedEvent.type === 'goal' && selectedEvent.scoreAfter && (
                <div className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">
                  Rezultat: {selectedEvent.scoreAfter}
                </div>
              )}
              
               {selectedEvent.type === 'card' && (
                 <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                   isYellowCard(selectedEvent)
                     ? 'bg-yellow-100 text-yellow-800'
                     : 'bg-red-100 text-red-800'
                 }`}>
                   {selectedEvent.card_type} karton
                 </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchTimeline;
