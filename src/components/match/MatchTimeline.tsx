
import React from 'react';
import { Clock, Target, Square } from 'lucide-react';

interface MatchTimelineProps {
  timeline: any[];
  duration?: number;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({ timeline, duration = 40 }) => {
  if (timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);
  
  // Sort events by minute
  const sortedTimeline = [...timeline].sort((a, b) => a.minute - b.minute);

  // Get team information from match details (assuming it's available in the timeline data)
  const getTeamPosition = (teamName: string) => {
    // We need to determine which team is home and which is away
    // This should ideally come from match details, but we'll infer from the first goal
    const firstGoal = sortedTimeline.find(event => event.type === 'goal');
    if (!firstGoal) return 'home'; // fallback
    
    // If this is the first goal's team, we need to check if it should be home or away
    // For now, we'll assume the team that appears first in our data structure
    // In a real app, this should come from match.home_team_name vs match.away_team_name
    return teamName === firstGoal.team_name ? 'away' : 'home';
  };

  // Calculate running score for each goal with correct team positioning
  const timelineWithScores = sortedTimeline.map((event, index) => {
    if (event.type === 'goal') {
      // Count goals up to this point for each team
      let homeScore = 0;
      let awayScore = 0;
      
      for (let i = 0; i <= index; i++) {
        if (sortedTimeline[i].type === 'goal') {
          const goalTeamPosition = getTeamPosition(sortedTimeline[i].team_name);
          if (goalTeamPosition === 'home') {
            homeScore++;
          } else {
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

  // Group events by minute to handle overlapping
  const eventsByMinute = timelineWithScores.reduce((acc, event) => {
    const minute = event.minute;
    if (!acc[minute]) acc[minute] = [];
    acc[minute].push(event);
    return acc;
  }, {} as { [key: number]: any[] });

  return (
    <div className="bg-white rounded-lg border p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-center mb-4 sm:mb-6 flex items-center justify-center gap-2">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="text-sm sm:text-base">Match Timeline ({duration} minutes)</span>
      </h3>
      
      {/* Visual Timeline Bar */}
      <div className="relative px-2 sm:px-4 mb-16">
        <div className="w-full h-3 bg-gray-200 rounded-full relative mb-12">
          {/* Halftime marker */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
            <div className="w-1 h-3 bg-gray-400"></div>
          </div>
          
          {/* Event markers on timeline - grouped by minute */}
          {Object.entries(eventsByMinute).map(([minute, events]) => {
            const position = Math.min((parseInt(minute) / duration) * 100, 100);
            const eventsArray = events as any[];
            return (
              <div
                key={`minute-${minute}`}
                className="absolute transform -translate-x-1/2"
                style={{ left: `${position}%`, top: '-8px' }}
              >
                {/* Stack multiple events vertically with better spacing */}
                <div className="flex flex-col-reverse items-center gap-2">
                  {eventsArray.map((event: any, index: number) => (
                    <div
                      key={`marker-${event.type}-${event.id}-${index}`}
                      className={`w-5 h-5 rounded-full border-2 border-white shadow-lg ${
                        event.type === 'goal' 
                          ? 'bg-green-500' 
                          : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                      title={`${event.minute}' - ${event.player_name} (${event.type === 'goal' ? 'Goal' : event.card_type})`}
                    >
                      {/* Add a small indicator for multiple events */}
                      {eventsArray.length > 1 && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                          {eventsArray.length}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Timeline minute markers - further below the timeline */}
        <div className="relative w-full">
          {/* Start marker */}
          <div className="absolute left-0 transform -translate-x-1/2 text-sm text-gray-700 font-medium text-center">
            0'
          </div>
          
          {/* Halftime marker */}
          <div className="absolute left-1/2 transform -translate-x-1/2 text-sm text-gray-700 font-medium text-center">
            {halfTime}'
          </div>
          
          {/* End marker */}
          <div className="absolute right-0 transform translate-x-1/2 text-sm text-gray-700 font-medium text-center">
            {duration}'
          </div>
          
          {/* Event minute markers */}
          {Object.keys(eventsByMinute).map((minute) => {
            const position = Math.min((parseInt(minute) / duration) * 100, 100);
            const isSpecialMarker = parseInt(minute) === 0 || parseInt(minute) === halfTime || parseInt(minute) === duration;
            
            if (isSpecialMarker) return null;
            
            return (
              <div
                key={`minute-label-${minute}`}
                className="absolute transform -translate-x-1/2 text-sm text-blue-700 font-bold"
                style={{ left: `${position}%` }}
              >
                {minute}'
              </div>
            );
          })}
        </div>
      </div>

      {/* Separator line */}
      <div className="border-t-2 border-gray-300 mb-6"></div>

      {/* Events List */}
      <div className="space-y-4">
        {Object.entries(eventsByMinute).map(([minute, events]) => {
          const eventsArray = events as any[];
          
          if (eventsArray.length === 1) {
            // Single event - use existing design
            const event = eventsArray[0];
            return (
              <div
                key={`event-${event.type}-${event.id}`}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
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

                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-lg text-gray-800">
                      {event.minute}'
                    </span>
                    <span className="font-semibold text-gray-900">
                      {event.player_name}
                    </span>
                    {event.type === 'goal' && event.scoreAfter && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-bold">
                        {event.scoreAfter}
                      </span>
                    )}
                    {event.type === 'card' && (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {event.card_type}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {event.team_name}
                  </div>
                </div>

                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  event.type === 'goal' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  {event.type === 'goal' ? 'GOAL' : 'CARD'}
                </div>
              </div>
            );
          } else {
            // Multiple events at same minute - grouped display
            return (
              <div
                key={`events-${minute}`}
                className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-bold text-xl text-blue-800">{minute}'</span>
                  <span className="text-sm text-blue-600 bg-blue-200 px-2 py-1 rounded">
                    Multiple Events
                  </span>
                </div>
                <div className="space-y-2">
                  {eventsArray.map((event: any, index: number) => (
                    <div key={`grouped-event-${event.type}-${event.id}-${index}`} className="flex items-center gap-3 bg-white p-2 rounded">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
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
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900">
                            {event.player_name}
                          </span>
                          {event.type === 'goal' && event.scoreAfter && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-bold">
                              {event.scoreAfter}
                            </span>
                          )}
                          {event.type === 'card' && (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {event.card_type}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-600">
                          {event.team_name}
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        event.type === 'goal' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {event.type === 'goal' ? 'GOAL' : 'CARD'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
};

export default MatchTimeline;
