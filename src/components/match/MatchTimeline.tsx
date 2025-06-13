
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

  if (timeline.length === 0) return null;

  const halfTime = Math.floor(duration / 2);

  return (
    <div className="bg-white rounded-lg border p-4 sm:p-6">
      <h3 className="text-base sm:text-lg font-bold text-center mb-4 sm:mb-6 flex items-center justify-center gap-2">
        <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="text-sm sm:text-base">Match Timeline ({duration} minutes)</span>
      </h3>
      
      <div className="relative px-2 sm:px-4">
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
          {timeline.map((event: any) => (
            <div
              key={`${event.type}-${event.id}`}
              className="absolute transform -translate-x-1/2"
              style={{ left: `${getTimelinePosition(event.minute)}%`, top: '-8px sm:-12px' }}
            >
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
              <div className="text-xs text-center text-gray-600 max-w-12 sm:max-w-20 overflow-hidden text-ellipsis whitespace-nowrap">
                {event.player_name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchTimeline;
