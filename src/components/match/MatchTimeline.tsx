
import React from 'react';
import { Clock, Target, Square } from 'lucide-react';

interface MatchTimelineProps {
  timeline: any[];
  duration?: number;
}

const MatchTimeline: React.FC<MatchTimelineProps> = ({ timeline, duration = 40 }) => {
  // Calculate position on timeline (0-100%)
  const getTimelinePosition = (minute: number) => {
    return Math.min((minute / duration) * 100, 100);
  };

  // Improved overlap detection and layout
  const getEventLayout = (events: any[]) => {
    const sortedEvents = [...events].sort((a, b) => a.minute - b.minute);
    const layout = sortedEvents.map((event, index) => {
      const position = getTimelinePosition(event.minute);
      let verticalLevel = 0;
      
      // Check for overlaps with all previous events
      for (let i = 0; i < index; i++) {
        const prevEvent = sortedEvents[i];
        const prevPosition = getTimelinePosition(prevEvent.minute);
        
        // If events are close (within 12% of timeline), we need to offset
        if (Math.abs(position - prevPosition) < 12) {
          // Find the next available vertical level
          const existingLevels = sortedEvents
            .slice(0, index)
            .filter(e => Math.abs(getTimelinePosition(e.minute) - position) < 12)
            .map((_, idx) => idx % 3); // We'll use 3 levels: 0 (center), 1 (top), 2 (bottom)
          
          // Find first available level
          verticalLevel = 0;
          while (existingLevels.includes(verticalLevel) && verticalLevel < 3) {
            verticalLevel++;
          }
          if (verticalLevel >= 3) verticalLevel = index % 3; // Fallback
        }
      }
      
      return {
        ...event,
        position,
        verticalLevel
      };
    });
    
    return layout;
  };

  if (timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);
  const eventLayout = getEventLayout(timeline);

  return (
    <div className="bg-white rounded-lg border p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-center mb-4 sm:mb-6 flex items-center justify-center gap-2">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="text-sm sm:text-base">Match Timeline ({duration} minutes)</span>
      </h3>
      
      <div className="relative px-2 sm:px-4" style={{ paddingTop: '80px', paddingBottom: '80px' }}>
        {/* Timeline base */}
        <div className="w-full h-1.5 sm:h-2 bg-gray-200 rounded-full relative">
          {/* Halftime marker */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
            <div className="w-0.5 sm:w-1 h-1.5 sm:h-2 bg-gray-400"></div>
            <div className="text-xs text-gray-600 mt-1 transform -translate-x-1/2 absolute left-1/2">
              {halfTime}'
            </div>
          </div>
          
          {/* Start and end markers */}
          <div className="absolute -left-2 -top-1 text-xs text-gray-600">0'</div>
          <div className="absolute -right-2 -top-1 text-xs text-gray-600">{duration}'</div>
          
          {/* Events on timeline */}
          {eventLayout.map((event: any) => {
            // Calculate vertical position based on level
            let topPosition = '-8px';
            let connectionHeight = '0px';
            
            if (event.verticalLevel === 1) {
              topPosition = '-70px';
              connectionHeight = '62px';
            } else if (event.verticalLevel === 2) {
              topPosition = '35px';
              connectionHeight = '27px';
            }
            
            return (
              <div
                key={`${event.type}-${event.id}`}
                className="absolute transform -translate-x-1/2"
                style={{ 
                  left: `${event.position}%`, 
                  top: topPosition
                }}
              >
                {/* Connection line for offset events */}
                {event.verticalLevel !== 0 && (
                  <div 
                    className="absolute w-0.5 bg-gray-300" 
                    style={{ 
                      height: connectionHeight,
                      left: '50%', 
                      top: event.verticalLevel === 1 ? '32px' : '-27px',
                      transform: 'translateX(-50%)'
                    }}
                  />
                )}
                
                <div className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full flex items-center justify-center border-1 sm:border-2 border-white shadow-lg ${
                  event.type === 'goal' 
                    ? 'bg-green-500' 
                    : event.card_type?.toLowerCase() === 'žuti' || event.card_type?.toLowerCase() === 'yellow'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                }`}>
                  {event.type === 'goal' ? (
                    <Target className="w-2 h-2 sm:w-3 sm:h-3 text-white" />
                  ) : (
                    <Square className="w-1.5 h-1.5 sm:w-2 sm:h-2 text-white" />
                  )}
                </div>
                <div className="text-xs text-center mt-1 font-medium">
                  {event.minute}'
                </div>
                <div className="text-xs text-center text-gray-600 max-w-20 sm:max-w-28 overflow-hidden text-ellipsis whitespace-nowrap">
                  {event.player_name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MatchTimeline;
