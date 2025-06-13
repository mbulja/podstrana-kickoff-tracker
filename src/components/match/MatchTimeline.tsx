
import React from 'react';
import { Clock, Target, Square, ArrowDown } from 'lucide-react';

interface MatchTimelineProps {
  timeline: any[];
  duration?: number;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({ timeline, duration = 40 }) => {
  if (timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);
  
  // Sort events by minute
  const sortedTimeline = [...timeline].sort((a, b) => a.minute - b.minute);

  // Get team information from match details
  const getTeamPosition = (teamName: string) => {
    const firstGoal = sortedTimeline.find(event => event.type === 'goal');
    if (!firstGoal) return 'home';
    return teamName === firstGoal.team_name ? 'away' : 'home';
  };

  // Calculate running score for each goal with correct team positioning
  const timelineWithScores = sortedTimeline.map((event, index) => {
    if (event.type === 'goal') {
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

  // Group events by minute
  const eventsByMinute = timelineWithScores.reduce((acc, event) => {
    const minute = event.minute;
    if (!acc[minute]) acc[minute] = [];
    acc[minute].push(event);
    return acc;
  }, {} as { [key: number]: any[] });

  return (
    <div className="bg-white rounded-lg border p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-center mb-6 flex items-center justify-center gap-2">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="text-sm sm:text-base">Match Timeline ({duration} minutes)</span>
      </h3>
      
      {/* Visual Timeline Bar */}
      <div className="relative px-4 mb-8">
        <div className="w-full h-4 bg-gradient-to-r from-blue-100 via-green-100 to-blue-100 rounded-full relative shadow-inner">
          {/* Halftime marker */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
            <div className="w-1 h-4 bg-gray-600 rounded"></div>
          </div>
          
          {/* Event markers on timeline */}
          {Object.entries(eventsByMinute).map(([minute, events]) => {
            const position = Math.min((parseInt(minute) / duration) * 100, 100);
            const eventsArray = events as any[];
            const hasMultipleEvents = eventsArray.length > 1;
            
            return (
              <div
                key={`minute-${minute}`}
                className="absolute transform -translate-x-1/2"
                style={{ left: `${position}%`, top: '-4px' }}
              >
                <div className="flex flex-col items-center">
                  {/* Single marker for the minute with event count if multiple */}
                  <div className="relative">
                    <div
                      className={`w-6 h-6 rounded-full border-3 border-white shadow-lg ${
                        eventsArray.some(e => e.type === 'goal') 
                          ? 'bg-green-500' 
                          : eventsArray.some(e => e.card_type?.toLowerCase() === 'žuti' || e.card_type?.toLowerCase() === 'yellow')
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                      }`}
                      title={`${minute}' - ${eventsArray.length} event${eventsArray.length > 1 ? 's' : ''}`}
                    />
                    {hasMultipleEvents && (
                      <div className="absolute -top-2 -right-2 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center font-bold border-2 border-white">
                        {eventsArray.length}
                      </div>
                    )}
                  </div>
                  
                  {/* Arrow pointing down to events */}
                  <ArrowDown className="w-4 h-4 text-gray-400 mt-1" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Timeline minute markers */}
        <div className="relative w-full mt-6">
          <div className="absolute left-0 transform -translate-x-1/2 text-sm text-gray-700 font-medium">
            0'
          </div>
          <div className="absolute left-1/2 transform -translate-x-1/2 text-sm text-gray-700 font-medium">
            {halfTime}'
          </div>
          <div className="absolute right-0 transform translate-x-1/2 text-sm text-gray-700 font-medium">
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

      {/* Events List - Clean design */}
      <div className="space-y-3">
        {Object.entries(eventsByMinute).map(([minute, events]) => {
          const eventsArray = events as any[];
          
          return (
            <div key={`events-${minute}`} className="space-y-2">
              {eventsArray.map((event: any, index: number) => (
                <div
                  key={`event-${event.type}-${event.id}-${index}`}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all duration-200 border-l-4 border-l-blue-500"
                >
                  {/* Event Icon */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
                    event.type === 'goal' 
                      ? 'bg-green-500' 
                      : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }`}>
                    {event.type === 'goal' ? (
                      <Target className="w-5 h-5 text-white" />
                    ) : (
                      <Square className="w-4 h-4 text-white" />
                    )}
                  </div>

                  {/* Event Details */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-bold text-xl text-blue-700">
                        {event.minute}'
                      </span>
                      <span className="font-semibold text-gray-900 text-lg">
                        {event.player_name}
                      </span>
                      {event.type === 'goal' && event.scoreAfter && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold border border-green-300">
                          {event.scoreAfter}
                        </span>
                      )}
                      {event.type === 'card' && (
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                            ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                            : 'bg-red-100 text-red-800 border border-red-300'
                        }`}>
                          {event.card_type}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1 font-medium">
                      {event.team_name}
                    </div>
                  </div>

                  {/* Event Type Badge */}
                  <div className={`px-3 py-2 rounded-full text-sm font-bold ${
                    event.type === 'goal' 
                      ? 'bg-green-500 text-white' 
                      : 'bg-orange-500 text-white'
                  }`}>
                    {event.type === 'goal' ? 'GOAL' : 'CARD'}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MatchTimeline;
