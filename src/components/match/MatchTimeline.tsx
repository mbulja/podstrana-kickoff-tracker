
import React, { useState } from 'react';
import { Clock, Target, Square, X } from 'lucide-react';

interface MatchTimelineProps {
  timeline: any[];
  duration?: number;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({ timeline, duration = 40 }) => {
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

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

  // Group events by minute for positioning
  const eventsByMinute = timelineWithScores.reduce((acc, event) => {
    if (!acc[event.minute]) {
      acc[event.minute] = [];
    }
    acc[event.minute].push(event);
    return acc;
  }, {} as Record<number, any[]>);

  // Create positioned events for timeline markers
  const positionedEvents = Object.entries(eventsByMinute).map(([minute, events]) => {
    const position = Math.min((parseInt(minute) / duration) * 100, 100);
    return {
      minute: parseInt(minute),
      position,
      events
    };
  });

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
  };

  const closePopup = () => {
    setSelectedEvent(null);
  };

  return (
    <div className="bg-white rounded-lg border p-6 relative">
      <h3 className="text-lg font-bold text-center mb-8 flex items-center justify-center gap-2">
        <Clock className="w-5 h-5" />
        Match Timeline ({duration} minutes)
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
          {positionedEvents.map((minuteGroup, groupIndex) => (
            <div
              key={`minute-${minuteGroup.minute}`}
              className="absolute transform -translate-x-1/2"
              style={{ left: `${minuteGroup.position}%`, top: '-8px' }}
            >
              <div className="flex items-center gap-1">
                {minuteGroup.events.map((event, eventIndex) => (
                  <div
                    key={`event-${event.type}-${event.id}-${eventIndex}`}
                    className={`w-4 h-4 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-110 transition-transform ${
                      event.type === 'goal' 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                          ? 'bg-yellow-500 hover:bg-yellow-600'
                          : 'bg-red-500 hover:bg-red-600'
                    }`}
                    onClick={() => handleEventClick(event)}
                    title={`${event.minute}' - ${event.player_name}`}
                  />
                ))}
              </div>
              {/* Minute label below events */}
              <div className="text-xs font-medium text-gray-600 text-center mt-1 bg-white px-1 rounded shadow-sm">
                {minuteGroup.minute}'
              </div>
            </div>
          ))}
        </div>

        {/* Events List */}
        <div className="space-y-4">
          {timelineWithScores.map((event, index) => (
            <div
              key={`event-list-${event.type}-${event.id}-${index}`}
              className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              onClick={() => handleEventClick(event)}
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

      {/* Event Popup */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-lg font-bold text-gray-900">Event Details</h4>
              <button
                onClick={closePopup}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  selectedEvent.type === 'goal' 
                    ? 'bg-green-500' 
                    : selectedEvent.card_type?.toLowerCase() === 'žuti' || selectedEvent.card_type?.toLowerCase() === 'yellow'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                }`}>
                  {selectedEvent.type === 'goal' ? (
                    <Target className="w-4 h-4 text-white" />
                  ) : (
                    <Square className="w-3 h-3 text-white" />
                  )}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {selectedEvent.type === 'goal' ? 'Goal' : 'Card'}
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedEvent.minute}' minute
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-3">
                <div className="font-medium text-gray-900 mb-1">
                  {selectedEvent.player_name}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {selectedEvent.team_name}
                </div>
                
                {selectedEvent.type === 'goal' && selectedEvent.scoreAfter && (
                  <div className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold">
                    Score: {selectedEvent.scoreAfter}
                  </div>
                )}
                
                {selectedEvent.type === 'card' && (
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    selectedEvent.card_type?.toLowerCase() === 'žuti' || selectedEvent.card_type?.toLowerCase() === 'yellow'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedEvent.card_type} Card
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchTimeline;
