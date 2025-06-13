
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

  // Calculate running score for each goal
  const timelineWithScores = sortedTimeline.map((event, index) => {
    if (event.type === 'goal') {
      // Count goals up to this point for each team
      let homeScore = 0;
      let awayScore = 0;
      
      for (let i = 0; i <= index; i++) {
        if (sortedTimeline[i].type === 'goal') {
          // Determine if this goal is for home or away team
          // You might need to adjust this logic based on your data structure
          if (sortedTimeline[i].team_name === sortedTimeline[0].team_name) {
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
      <div className="relative px-2 sm:px-4 mb-12">
        <div className="w-full h-3 bg-gray-200 rounded-full relative mb-8">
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
                style={{ left: `${position}%`, top: '-6px' }}
              >
                {/* Stack multiple events vertically */}
                <div className="flex flex-col-reverse items-center gap-1">
                  {eventsArray.map((event: any, index: number) => (
                    <div
                      key={`marker-${event.type}-${event.id}-${index}`}
                      className={`w-4 h-4 rounded-full border-2 border-white shadow-lg ${
                        event.type === 'goal' 
                          ? 'bg-green-500' 
                          : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                      title={`${event.minute}' - ${event.player_name} (${event.type === 'goal' ? 'Goal' : event.card_type})`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Timeline minute markers - below the timeline */}
        <div className="relative w-full">
          {/* Start marker */}
          <div className="absolute left-0 transform -translate-x-1/2 text-xs text-gray-600 text-center">
            0'
          </div>
          
          {/* Halftime marker */}
          <div className="absolute left-1/2 transform -translate-x-1/2 text-xs text-gray-600 text-center">
            {halfTime}'
          </div>
          
          {/* End marker */}
          <div className="absolute right-0 transform translate-x-1/2 text-xs text-gray-600 text-center">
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
                className="absolute transform -translate-x-1/2 text-xs text-blue-600 font-medium"
                style={{ left: `${position}%` }}
              >
                {minute}'
              </div>
            );
          })}
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {timelineWithScores.map((event: any, index: number) => (
          <div
            key={`event-${event.type}-${event.id}-${index}`}
            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {/* Event Icon */}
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

            {/* Event Details */}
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

            {/* Event Type Label */}
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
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
};

export default MatchTimeline;
