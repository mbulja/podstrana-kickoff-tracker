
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

  // Get team information from match details
  const getTeamPosition = (teamName: string) => {
    const firstGoal = sortedTimeline.find(event => event.type === 'goal');
    if (!firstGoal) return 'home';
    return teamName === firstGoal.team_name ? 'home' : 'away';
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

  return (
    <div className="bg-white rounded-lg border p-6">
      <h3 className="text-lg font-bold text-center mb-8 flex items-center justify-center gap-2">
        <Clock className="w-5 h-5" />
        Match Timeline ({duration} minutes)
      </h3>
      
      {/* Clean Timeline Design */}
      <div className="space-y-6">
        {/* Timeline Bar */}
        <div className="relative">
          <div className="w-full h-2 bg-gradient-to-r from-blue-200 via-green-200 to-blue-200 rounded-full shadow-sm"></div>
          
          {/* Time markers */}
          <div className="flex justify-between mt-2 text-sm font-medium text-gray-600">
            <span>0'</span>
            <span>{halfTime}'</span>
            <span>{duration}'</span>
          </div>
          
          {/* Event markers on timeline */}
          {timelineWithScores.map((event, index) => {
            const position = Math.min((event.minute / duration) * 100, 100);
            
            return (
              <div
                key={`marker-${event.type}-${event.id}-${index}`}
                className="absolute transform -translate-x-1/2"
                style={{ left: `${position}%`, top: '-6px' }}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white shadow-md ${
                    event.type === 'goal' 
                      ? 'bg-green-500' 
                      : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                  }`}
                  title={`${event.minute}' - ${event.player_name}`}
                />
              </div>
            );
          })}
        </div>

        {/* Events List */}
        <div className="space-y-4">
          {timelineWithScores.map((event, index) => (
            <div
              key={`event-${event.type}-${event.id}-${index}`}
              className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* Time Badge */}
              <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                {event.minute}'
              </div>

              {/* Event Icon */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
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
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-semibold text-gray-900">
                    {event.player_name}
                  </span>
                  {event.type === 'goal' && event.scoreAfter && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold">
                      {event.scoreAfter}
                    </span>
                  )}
                  {event.type === 'card' && (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {event.card_type}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  {event.team_name}
                </div>
              </div>

              {/* Event Type */}
              <div className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold text-white ${
                event.type === 'goal' ? 'bg-green-600' : 'bg-orange-600'
              }`}>
                {event.type === 'goal' ? 'GOAL' : 'CARD'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchTimeline;
